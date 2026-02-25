import { ResizeMode, Video } from "expo-av";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Image,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import {
  PanGestureHandler,
  PinchGestureHandler,
  State,
} from "react-native-gesture-handler";

// Import logic from the media model
import { MediaKind, MediaShape, uploadToCloudinary } from "@/models/Media";
import { Ionicons } from "@expo/vector-icons";

type Props = {
  isPreview: boolean;
  kind: MediaKind;
  uri: string | null;
  width: number;
  height: number;
  x: number;
  y: number;
  scale?: number;
  shape: MediaShape;
  onChangeMedia: (
    patch: Partial<{
      kind: MediaKind;
      uri: string | null;
      width: number;
      height: number;
      x: number;
      y: number;
      scale: number;
      shape: MediaShape;
    }>,
  ) => void;
};

/* ---------- Cloudinary Upload Logic ---------- */

/**
 * Limit a value between min and max
 */
const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

/* ---------- Component ---------- */

/**
 * Block for handling images and videos with resize and move features
 */
export default function MediaBlock({
  isPreview,
  kind,
  uri,
  width,
  height,
  x,
  y,
  scale: savedScale,
  shape,
  onChangeMedia,
}: Props) {
  const isCover = shape === "cover";
  const [showHandles, setShowHandles] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Animation values for movement and scaling
  const animatedScale = useRef(new Animated.Value(1)).current;
  const safeX = typeof x === "number" ? x : 0;
  const safeY = typeof y === "number" ? y : 0;
  const translateX = useRef(new Animated.Value(safeX)).current;
  const translateY = useRef(new Animated.Value(safeY)).current;
  const offset = useRef({ x: safeX, y: safeY });

  /**
   * Sync animation values when position props change
   */
  useEffect(() => {
    const nx = typeof x === "number" ? x : 0;
    const ny = typeof y === "number" ? y : 0;
    offset.current = { x: nx, y: ny };
    translateX.setValue(nx);
    translateY.setValue(ny);
  }, [x, y]);

  /* ---------- Pinch (Zoom) ---------- */

  // Handle zoom gesture
  const onPinchEvent = Animated.event(
    [{ nativeEvent: { scale: animatedScale } }],
    {
      useNativeDriver: false,
    },
  );

  /**
   * Save the new size after zoom ends
   */
  const onPinchStateChange = (e: any) => {
    if (
      e.nativeEvent.state === State.END ||
      e.nativeEvent.state === State.CANCELLED
    ) {
      const s = e.nativeEvent.scale ?? 1;
      if (isCover) {
        animatedScale.setValue(1);
        return;
      }

      let newW = clamp(Math.round(width * s), 120, 420);
      let newH = clamp(Math.round(height * s), 90, 500);

      if (shape === "square" || shape === "circle") {
        const side = clamp(Math.min(newW, newH), 120, 420);
        newW = side;
        newH = side;
      }

      // Update parent with new dimensions and zoom level
      onChangeMedia({
        width: newW,
        height: newH,
        scale: s,
      });
      animatedScale.setValue(1);
    }
  };

  /* ---------- Drag Resize ---------- */

  const start = useRef({ w: width, h: height });
  const startResize = () => {
    start.current = { w: width, h: height };
  };

  /**
   * Update width while dragging the right handle
   */
  const resizeWidth = (dx: number) => {
    let newW = clamp(start.current.w + dx, 120, 420);
    let newH = height;
    if (shape === "square" || shape === "circle") newH = newW;
    onChangeMedia({ width: newW, height: newH });
  };

  /**
   * Update height while dragging the bottom handle
   */
  const resizeHeight = (dy: number) => {
    let newH = clamp(start.current.h + dy, 90, 500);
    let newW = width;
    if (shape === "square" || shape === "circle") newW = newH;
    onChangeMedia({ width: newW, height: newH });
  };

  /* ---------- Move ---------- */

  /**
   * Update position during drag
   */
  const onMoveEvent = (e: any) => {
    const dx = e.nativeEvent.translationX ?? 0;
    const dy = e.nativeEvent.translationY ?? 0;
    translateX.setValue(offset.current.x + dx);
    translateY.setValue(offset.current.y + dy);
  };

  /**
   * Save final position after drag ends
   */
  const onMoveStateChange = (e: any) => {
    if (
      e.nativeEvent.state === State.END ||
      e.nativeEvent.state === State.CANCELLED
    ) {
      const dx = e.nativeEvent.translationX ?? 0;
      const dy = e.nativeEvent.translationY ?? 0;
      const newX = offset.current.x + dx;
      const newY = offset.current.y + dy;

      onChangeMedia({ x: newX, y: newY });

      offset.current = { x: newX, y: newY };
      translateX.setValue(newX);
      translateY.setValue(newY);
    }
  };

  /* ---------- Media logic ---------- */

  /**
   * Request and verify camera or library permissions
   */
  const ensurePerms = async (from: "camera" | "library") => {
    const title = from === "camera" ? "No Camera Access" : "No Photo Access";
    const message =
      from === "camera"
        ? "Camera permission is off. Please enable it in phone settings to take photos."
        : "Photo permission is off. Please enable it in phone settings to choose from gallery.";

    const current =
      from === "camera"
        ? await ImagePicker.getCameraPermissionsAsync()
        : await ImagePicker.getMediaLibraryPermissionsAsync();

    if (current.granted) return true;

    if (current.canAskAgain) {
      const req =
        from === "camera"
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (req.granted) return true;
    }

    Alert.alert(title, message, [
      { text: "Cancel", style: "cancel" },
      { text: "Open Settings", onPress: () => Linking.openSettings() },
    ]);

    return false;
  };

  /**
   * Open gallery and upload selected photo
   */
  const pickFromLibrary = async () => {
    const ok = await ensurePerms("library");
    if (!ok) return;

    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
        allowsEditing: true,
      });
      if (res.canceled || !res.assets?.[0]?.uri) return;
      setIsUploading(true);
      const publicUrl = await uploadToCloudinary(res.assets[0].uri);
      onChangeMedia({ uri: publicUrl, kind: "image", scale: 1 }); // Reset zoom for new photo
    } catch (e) {
      Alert.alert("Error", "Failed to upload photo");
    } finally {
      setIsUploading(false);
    }
  };

  /**
   * Open camera and upload captured photo
   */
  const captureWithCamera = async () => {
    const ok = await ensurePerms("camera");
    if (!ok) return;

    try {
      const res = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
        allowsEditing: true,
      });
      if (res.canceled || !res.assets?.[0]?.uri) return;
      setIsUploading(true);
      const publicUrl = await uploadToCloudinary(res.assets[0].uri);
      onChangeMedia({ uri: publicUrl, kind: "image", scale: 1 });
    } catch (e) {
      Alert.alert("Error", "Failed to capture photo");
    } finally {
      setIsUploading(false);
    }
  };

  /**
   * Calculate border radius based on selected shape
   */
  const radius = useMemo(() => {
    if (shape === "circle") return Math.min(width, height) / 2;
    if (shape === "rounded") return 18;
    return 0;
  }, [shape, width, height]);

  /**
   * Change block shape and adjust dimensions if needed
   */
  const setShape = (s: MediaShape) => {
    if (s === "cover") {
      onChangeMedia({ shape: "cover", width: 360, height: 200, scale: 1 });
      return;
    }
    if (s === "square" || s === "circle") {
      const side = Math.min(width, height);
      onChangeMedia({ shape: s, width: side, height: side });
    } else {
      onChangeMedia({ shape: s });
    }
  };

  // Combine position and zoom animations for the container
  const mediaBoxStyle = useMemo<Animated.WithAnimatedObject<ViewStyle>>(
    () => ({
      width,
      height,
      borderRadius: isCover ? 0 : radius,
      overflow: "hidden",
      backgroundColor: "#F2F2F2",
      transform: [
        { translateX },
        { translateY },
        { scale: isPreview ? savedScale || 1 : animatedScale },
      ],
    }),
    [
      width,
      height,
      radius,
      isCover,
      translateX,
      translateY,
      animatedScale,
      isPreview,
      savedScale,
    ],
  );

  return (
    <View style={styles.card}>
      {isUploading ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Uploading...</Text>
        </View>
      ) : !uri ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No media yet</Text>
          {!isPreview && (
            <Text style={styles.emptyHint}>Choose from gallery or camera</Text>
          )}
        </View>
      ) : (
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => !isPreview && setShowHandles((v) => !v)}
        >
          <View style={styles.resizeWrapper}>
            <PinchGestureHandler
              enabled={!isPreview && !isCover}
              onGestureEvent={onPinchEvent}
              onHandlerStateChange={onPinchStateChange}
            >
              <PanGestureHandler
                enabled={!isPreview && !isCover}
                activateAfterLongPress={200}
                onGestureEvent={onMoveEvent}
                onHandlerStateChange={onMoveStateChange}
              >
                <Animated.View style={mediaBoxStyle}>
                  {kind === "image" ? (
                    <Image
                      source={{ uri }}
                      style={{ width: "100%", height: "100%" }}
                      resizeMode="cover"
                    />
                  ) : (
                    <Video
                      source={{ uri }}
                      style={{ width: "100%", height: "100%" }}
                      resizeMode={ResizeMode.COVER}
                      useNativeControls
                    />
                  )}
                </Animated.View>
              </PanGestureHandler>
            </PinchGestureHandler>

            {/* Show resize handles in edit mode */}
            {!isPreview && showHandles && !isCover && (
              <>
                <PanGestureHandler
                  onBegan={startResize}
                  onGestureEvent={(e) =>
                    resizeWidth(e.nativeEvent.translationX)
                  }
                >
                  <View style={styles.resizeHandleRight}>
                    <Ionicons name="chevron-forward" size={20} color="#fff" />
                  </View>
                </PanGestureHandler>
                <PanGestureHandler
                  onBegan={startResize}
                  onGestureEvent={(e) =>
                    resizeHeight(e.nativeEvent.translationY)
                  }
                >
                  <View style={styles.resizeHandleBottom}>
                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color="#fff"
                      style={{ transform: [{ rotate: "90deg" }] }}
                    />
                  </View>
                </PanGestureHandler>
              </>
            )}
          </View>
        </TouchableOpacity>
      )}

      {/* Editor toolbar for source and shape selection */}
      {!isPreview && (
        <>
          <View style={styles.toolbar}>
            <TouchableOpacity
              style={styles.btn}
              onPress={pickFromLibrary}
              disabled={isUploading}
            >
              <Text style={styles.btnText}>Gallery (Cloud)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.btn}
              onPress={captureWithCamera}
              disabled={isUploading}
            >
              <Text style={styles.btnText}>Camera (Cloud)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btn, styles.danger]}
              onPress={() => onChangeMedia({ uri: null })}
              disabled={!uri || isUploading}
            >
              <Text style={styles.btnText}>Remove</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Shape:</Text>
            {(
              ["rect", "square", "rounded", "circle", "cover"] as MediaShape[]
            ).map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.pill, shape === s && styles.pillActive]}
                onPress={() => setShape(s)}
              >
                <Text
                  style={[
                    styles.pillText,
                    shape === s && styles.pillTextActive,
                  ]}
                >
                  {s}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, padding: 14 },
  empty: { paddingVertical: 26, alignItems: "center" },
  emptyTitle: { fontWeight: "900", color: "#333" },
  emptyHint: { marginTop: 6, color: "#777", fontWeight: "700" },
  resizeWrapper: {
    alignSelf: "center",
    position: "relative",
    paddingBottom: 36,
    paddingRight: 36,
  },
  resizeHandleRight: {
    position: "absolute",
    right: 25,
    top: "50%",
    transform: [{ translateY: -16 }],
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 20,
  },
  resizeHandleBottom: {
    position: "absolute",
    bottom: 20,
    left: "50%",
    transform: [{ translateX: -15 }],
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 20,
  },
  toolbar: { marginTop: 12, gap: 10 },
  btn: {
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: "#FAFAFA",
    borderWidth: 1,
    borderColor: "#eee",
    alignItems: "center",
  },
  danger: { backgroundColor: "#FFF3F3", borderColor: "#ffd6d6" },
  btnText: { fontWeight: "900", color: "#333" },
  row: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  label: { fontWeight: "900", color: "#333" },
  pill: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: "#FAFAFA",
    borderWidth: 1,
    borderColor: "#eee",
  },
  pillActive: { backgroundColor: "#F3ECFF", borderColor: "#7B2EFF" },
  pillText: { fontWeight: "900", color: "#333" },
  pillTextActive: { color: "#7B2EFF" },
});
