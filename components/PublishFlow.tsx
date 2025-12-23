import React from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type PublishFlowProps = {
  publishVisible: boolean;
  shareVisible: boolean;
  shareValue: string | null;

  onClosePublish: () => void;
  onPublishViaLink: () => void;
  onPublishViaQR: () => void;
  onCloseShare: () => void;
  onCopy: () => void;
  onShare: () => void;
  onConfirm: () => void;
};

export default function PublishFlow({
  publishVisible,
  shareVisible,
  shareValue,
  onClosePublish,
  onPublishViaLink,
  onPublishViaQR,
  onCopy,
  onShare,
  onConfirm,
  onCloseShare,
}: PublishFlowProps) {

  return (
    <>
      {/* -------- Publish choice modal -------- */}
      <Modal transparent animationType="fade" visible={publishVisible}>
        <View style={styles.menuOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={onClosePublish}
            />

          <View style={styles.menuBox}>
            <TouchableOpacity style={styles.closeX} onPress={onClosePublish} hitSlop={10}>
              <Text style={styles.closeXText}>✕</Text>
            </TouchableOpacity>
            <View style={styles.header}>
              <Text style={[styles.menuItemText, { textAlign: 'center' }]}>
                How would you like to publish?
              </Text>
            </View>

            <TouchableOpacity style={styles.menuItem} onPress={onPublishViaLink}>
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

      {/* -------- Share result modal -------- */}
      <Modal transparent animationType="fade" visible={shareVisible}>
        <View style={styles.menuOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={onCloseShare}
          />
          <View style={styles.menuBox}>
            <TouchableOpacity style={styles.closeX} onPress={onCloseShare} hitSlop={10}>
              <Text style={styles.closeXText}>✕</Text>
            </TouchableOpacity>

            <View style={styles.resultHeader}>
              <Text style={[styles.menuItemText, { textAlign: 'center' }]}>
                Your share is ready
              </Text>
            </View>

            <View style={{ padding: 16 }}>
              <Text
                selectable
                style={{
                  textAlign: 'center',
                  fontWeight: '700',
                  marginBottom: 12,
                }}
              >
                {shareValue}
              </Text>

              <TouchableOpacity style={styles.menuItem} onPress={onCopy}>
                <Text style={styles.menuItemText}>Copy</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} onPress={onShare}>
                <Text style={styles.menuItemText}>Share</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.menuItem, { borderBottomWidth: 0 }]}
                onPress={onConfirm}
                >
                <Text
                  style={[styles.menuItemText, { textAlign: 'center' }]}
                >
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
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  menuBox: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.22)',
  },
  header: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.06)',
  },
  resultHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.06)',
  },
  menuItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.06)',
  },
  menuItemText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#2D1B69',
  },
  closeX: {
  position: 'absolute',
  top: 10,
  right: 10,
  width: 34,
  height: 34,
  borderRadius: 12,
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: 'rgba(255,255,255,0.9)',
  borderWidth: 1,
  borderColor: 'rgba(0,0,0,0.08)',
  zIndex: 50,
},
closeXText: {
  fontSize: 16,
  fontWeight: '900',
  color: '#2D1B69',
},

});


