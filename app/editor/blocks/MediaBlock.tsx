import { ResizeMode, Video } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';
import React, { useMemo, useRef } from 'react';
import {
    Alert,
    Animated,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { PinchGestureHandler, State } from 'react-native-gesture-handler';

export type MediaKind = 'image' | 'video';
export type MediaShape = 'rect' | 'square' | 'circle' | 'rounded';

type Props = {
  isPreview: boolean;

  kind: MediaKind;
  uri: string | null;

  width: number;
  height: number;
  shape: MediaShape;

  onChangeMedia: (patch: Partial<{
    kind: MediaKind;
    uri: string | null;
    width: number;
    height: number;
    shape: MediaShape;
  }>) => void;
};

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

export default function MediaBlock({
  isPreview,
  kind,
  uri,
  width,
  height,
  shape,
  onChangeMedia,
}: Props) {
  /* ---------- Pinch ---------- */
  const scale = useRef(new Animated.Value(1)).current;

  const onPinchEvent = Animated.event(
    [{ nativeEvent: { scale } }],
    { useNativeDriver: true }
  );

  const onPinchStateChange = (e: any) => {
    if (
      e.nativeEvent.state === State.END ||
      e.nativeEvent.state === State.CANCELLED
    ) {
      const s = e.nativeEvent.scale ?? 1;
      let newW = clamp(Math.round(width * s), 120, 360);
      let newH = clamp(Math.round(height * s), 90, 420);

      if (shape === 'square' || shape === 'circle') {
        const side = clamp(Math.min(newW, newH), 120, 360);
        newW = side;
        newH = side;
      }

      onChangeMedia({ width: newW, height: newH });
      scale.setValue(1);
    }
  };

  /* ---------- Media picking ---------- */
  const ensurePerms = async (from: 'camera' | 'library') => {
    const res =
      from === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (res.status !== 'granted') {
      throw new Error('Permission denied');
    }
  };

  const pickFromLibrary = async () => {
    try {
      await ensurePerms('library');
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        quality: 1,
        allowsEditing: true, // ← חיתוך בסיסי לתמונות
      });

      if (res.canceled) return;
      const asset = res.assets?.[0];
      if (!asset?.uri) return;

      onChangeMedia({
        uri: asset.uri,
        kind: asset.type === 'video' ? 'video' : 'image',
      });
    } catch {
      Alert.alert('Permission needed', 'Please allow gallery access');
    }
  };

  const captureWithCamera = async () => {
    try {
      await ensurePerms('camera');
      const res = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        quality: 1,
        allowsEditing: true,
      });

      if (res.canceled) return;
      const asset = res.assets?.[0];
      if (!asset?.uri) return;

      onChangeMedia({
        uri: asset.uri,
        kind: asset.type === 'video' ? 'video' : 'image',
      });
    } catch {
      Alert.alert('Permission needed', 'Please allow camera access');
    }
  };

  /* ---------- Shape ---------- */
  const radius = useMemo(() => {
    if (shape === 'circle') return Math.min(width, height) / 2;
    if (shape === 'rounded') return 18;
    return 0;
  }, [shape, width, height]);

  const setShape = (s: MediaShape) => {
    if (s === 'square' || s === 'circle') {
      const side = Math.min(width, height);
      onChangeMedia({ shape: s, width: side, height: side });
    } else {
      onChangeMedia({ shape: s });
    }
  };

  const mediaBoxStyle = {
    width,
    height,
    borderRadius: radius,
    overflow: 'hidden' as const,
    backgroundColor: '#F2F2F2',
    alignSelf: 'center' as const,
  };

  return (
    <View>
      <View style={styles.card}>
        {!uri ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No media yet</Text>
            {!isPreview && (
              <Text style={styles.emptyHint}>
                Choose from gallery or camera
              </Text>
            )}
          </View>
        ) : (
          <PinchGestureHandler
            enabled={!isPreview}
            onGestureEvent={onPinchEvent}
            onHandlerStateChange={onPinchStateChange}
          >
            <Animated.View
              style={[mediaBoxStyle, { transform: [{ scale }] }]}
            >
              {kind === 'image' ? (
                <Image
                  source={{ uri }}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="cover"
                />
              ) : (
                <Video
                  source={{ uri }}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode={ResizeMode.COVER}
                  useNativeControls
                />
              )}
            </Animated.View>
          </PinchGestureHandler>
        )}

        {!isPreview && (
          <>
            <View style={styles.toolbar}>
              <TouchableOpacity style={styles.btn} onPress={pickFromLibrary}>
                <Text style={styles.btnText}>Pick from Gallery</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.btn} onPress={captureWithCamera}>
                <Text style={styles.btnText}>Take Photo / Video</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.btn, styles.danger]}
                onPress={() => onChangeMedia({ uri: null })}
                disabled={!uri}
              >
                <Text style={styles.btnText}>Remove</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Shape:</Text>
              {(['rect', 'square', 'rounded', 'circle'] as MediaShape[]).map(
                (s) => (
                  <TouchableOpacity
                    key={s}
                    style={[
                      styles.pill,
                      shape === s && styles.pillActive,
                    ]}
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
                )
              )}
            </View>

            <Text style={styles.hint}>
              Pinch with two fingers to resize
            </Text>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    padding: 14,
  },

  empty: { paddingVertical: 26, alignItems: 'center' },
  emptyTitle: { fontWeight: '900', color: '#333' },
  emptyHint: { marginTop: 6, color: '#777', fontWeight: '700' },

  toolbar: { marginTop: 12, gap: 10 },
  btn: {
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#eee',
    alignItems: 'center',
  },
  danger: { backgroundColor: '#FFF3F3', borderColor: '#ffd6d6' },
  btnText: { fontWeight: '900', color: '#333' },

  row: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  label: { fontWeight: '900', color: '#333' },

  pill: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#eee',
  },
  pillActive: { backgroundColor: '#F3ECFF', borderColor: '#7B2EFF' },
  pillText: { fontWeight: '900', color: '#333' },
  pillTextActive: { color: '#7B2EFF' },

  hint: {
    marginTop: 10,
    color: '#777',
    fontWeight: '700',
    textAlign: 'center',
  },
});
