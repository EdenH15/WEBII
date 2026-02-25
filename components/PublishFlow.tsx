import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import React, { useRef } from "react";
import {
  Alert,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import QRCode from "react-native-qrcode-svg";

type PublishFlowProps = {
  publishVisible: boolean;
  shareVisible: boolean;
  shareValue: string | null;
  shareMode: "link" | "qr";

  onClosePublish: () => void;
  onPublishViaLink: () => void;
  onPublishViaQR: () => void;
  onCloseShare: () => void;
  onCopy: () => void;
  onShare: () => void;
  onConfirm: () => void;
};

/**
 * Component to handle the flow of publishing a page via link or QR code
 */
export default function PublishFlow({
  publishVisible,
  shareVisible,
  shareValue,
  shareMode,
  onClosePublish,
  onPublishViaLink,
  onPublishViaQR,
  onCopy,
  onShare,
  onConfirm,
  onCloseShare,
}: PublishFlowProps) {
  const qrRef = useRef<any>(null);

  /**
   * Capture the QR code as an image and trigger the native share sheet
   */
  const shareQrImage = async () => {
    // Check if link is available before generating QR
    if (!shareValue || shareValue.trim().length === 0) {
      Alert.alert(
        "QR not ready",
        "Link is still generating. Try again in a moment.",
      );
      return;
    }

    const node = qrRef.current;
    if (!node || typeof node.toDataURL !== "function") {
      Alert.alert("QR not ready", "QR code is still rendering. Try again.");
      return;
    }

    const dir = FileSystem.cacheDirectory;
    if (!dir) {
      Alert.alert("Sharing error", "No cache directory available.");
      return;
    }

    const fileUri = dir + `webii-qr-${Date.now()}.png`;

    try {
      // convert callback to promise to handle async flow
      const base64 = await new Promise<string>((resolve, reject) => {
        try {
          node.toDataURL((data: string) => {
            if (!data) reject(new Error("Empty QR data"));
            else resolve(data);
          });
        } catch (e) {
          reject(e);
        }
      });

      // Save the QR image to temporary storage
      await FileSystem.writeAsStringAsync(fileUri, base64, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const available = await Sharing.isAvailableAsync();
      if (!available) {
        Alert.alert(
          "Sharing not available",
          "This device can't open the share sheet.",
        );
        return;
      }

      // Open the system share dialog
      await Sharing.shareAsync(fileUri, {
        mimeType: "image/png",
        dialogTitle: "Share QR",
        UTI: "public.png",
      });
    } catch (e) {
      console.log("Share QR failed:", e);
      Alert.alert(
        "Sharing failed",
        "Couldn't share the QR image. Please try again.",
      );
    } finally {
      // cleanup temp file after sharing
      try {
        await FileSystem.deleteAsync(fileUri, { idempotent: true });
      } catch {}
    }
  };

  return (
    <>
      {/* Choice modal: Ask user to pick Link or QR */}
      <Modal transparent animationType="fade" visible={publishVisible}>
        <View style={styles.menuOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={onClosePublish}
          />

          <View style={styles.menuBox}>
            <TouchableOpacity
              style={styles.closeX}
              onPress={onClosePublish}
              hitSlop={10}
            >
              <Text style={styles.closeXText}>✕</Text>
            </TouchableOpacity>

            <View style={styles.header}>
              <Text style={[styles.menuItemText, { textAlign: "center" }]}>
                How would you like to publish?
              </Text>
            </View>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={onPublishViaLink}
            >
              <Text style={styles.menuItemText}>Publish via Link</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.menuItem, { borderBottomWidth: 0 }]}
              onPress={onPublishViaQR}
            >
              <Text style={styles.menuItemText}>Publish via QR</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Result modal: Show generated QR or Link for sharing */}
      <Modal transparent animationType="fade" visible={shareVisible}>
        <View style={styles.menuOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={onCloseShare}
          />

          <View style={styles.menuBox}>
            <TouchableOpacity
              style={styles.closeX}
              onPress={onCloseShare}
              hitSlop={10}
            >
              <Text style={styles.closeXText}>✕</Text>
            </TouchableOpacity>

            <View style={styles.resultHeader}>
              <Text style={[styles.menuItemText, { textAlign: "center" }]}>
                Your share is ready
              </Text>
            </View>

            <View style={{ padding: 16, alignItems: "center" }}>
              {shareMode === "qr" ? (
                <>
                  <Text style={{ fontWeight: "700", marginBottom: 12 }}>
                    Scan to open
                  </Text>

                  {!!shareValue && shareValue.trim().length > 0 ? (
                    <QRCode
                      value={shareValue}
                      size={180}
                      getRef={(c) => (qrRef.current = c)}
                    />
                  ) : (
                    <Text style={{ fontWeight: "700", marginBottom: 12 }}>
                      Generating link…
                    </Text>
                  )}

                  {!!shareValue && (
                    <Text
                      selectable
                      style={{
                        marginTop: 12,
                        textAlign: "center",
                        fontWeight: "700",
                      }}
                    >
                      {shareValue}
                    </Text>
                  )}
                </>
              ) : (
                <Text
                  selectable
                  style={{
                    textAlign: "center",
                    fontWeight: "700",
                    marginBottom: 12,
                  }}
                >
                  {shareValue}
                </Text>
              )}

              <TouchableOpacity style={styles.menuItem} onPress={onCopy}>
                <Text style={styles.menuItemText}>Copy link</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={shareMode === "qr" ? shareQrImage : onShare}
              >
                <Text style={styles.menuItemText}>Share</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.menuItem, { borderBottomWidth: 0 }]}
                onPress={onConfirm}
              >
                <Text style={[styles.menuItemText, { textAlign: "center" }]}>
                  OK
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  menuOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.25)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  menuBox: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderWidth: 1,
    borderColor: "rgba(123,46,255,0.22)",
  },
  header: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.06)",
  },
  resultHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.06)",
  },
  menuItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.06)",
  },
  menuItemText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#2D1B69",
  },
  closeX: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.9)",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    zIndex: 50,
  },
  closeXText: {
    fontSize: 16,
    fontWeight: "900",
    color: "#2D1B69",
  },
});
