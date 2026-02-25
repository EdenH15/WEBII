import { getCurrentLocation } from "@/services/locationService";
import React from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// Import location model from models folder
import { LocationValue } from "../../../models/Location";

type Props = {
  isPreview: boolean;
  value: LocationValue;
  onChange: (patch: Partial<LocationValue>) => void;
};

/**
 * Component for selecting and displaying a geographic location
 */
export default function LocationBlock({ isPreview, value, onChange }: Props) {
  const title = value.title ?? "";
  const address = value.address ?? "";
  const lat = value.latitude;
  const lng = value.longitude;

  // Helpers to check if location data exists
  const hasCoords = typeof lat === "number" && typeof lng === "number";
  const hasAddress = address.trim().length > 0;

  const [loading, setLoading] = React.useState(false);

  /**
   * Fetch current GPS coordinates and update values
   */
  const useGps = async () => {
    setLoading(true);
    try {
      const picked = await getCurrentLocation();
      onChange({
        latitude: picked.latitude,
        longitude: picked.longitude,
        address: picked.address || address || "",
      });
    } catch (e: any) {
      Alert.alert("Location", e?.message ?? "Couldn't get location");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Reset coordinate values
   */
  const clearLocation = () => {
    onChange({
      latitude: undefined,
      longitude: undefined,
    });
  };

  /**
   * Open navigation in Waze app
   */
  const openWaze = () => {
    if (hasCoords) {
      const url = `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;
      Linking.openURL(url).catch(() =>
        Alert.alert("Error", "Couldn't open Waze"),
      );
      return;
    }

    if (hasAddress) {
      const q = encodeURIComponent(address);
      const url = `https://waze.com/ul?q=${q}&navigate=yes`;
      Linking.openURL(url).catch(() =>
        Alert.alert("Error", "Couldn't open Waze"),
      );
      return;
    }

    Alert.alert("No location", "Use GPS or type an address first.");
  };

  /**
   * Open navigation in Google Maps
   */
  const openGoogleMaps = () => {
    if (hasCoords) {
      const url = `http://maps.google.com/maps?q=${lat},${lng}`;
      Linking.openURL(url).catch(() =>
        Alert.alert("Error", "Couldn't open Google Maps"),
      );
      return;
    }

    if (hasAddress) {
      const q = encodeURIComponent(address);
      const url = `http://maps.google.com/maps?q=${q}`;
      Linking.openURL(url).catch(() =>
        Alert.alert("Error", "Couldn't open Google Maps"),
      );
      return;
    }

    Alert.alert("No location", "Use GPS or type an address first.");
  };

  return (
    <View style={{ gap: 12 }}>
      {isPreview ? (
        <View style={styles.previewCard}>
          <Text style={styles.previewTitle}>{title || "Location"}</Text>
          {!!address && <Text style={styles.previewSub}>{address}</Text>}
          {hasCoords && (
            <Text style={styles.previewSub}>
              {lat!.toFixed(6)}, {lng!.toFixed(6)}
            </Text>
          )}
          <View style={styles.row}>
            <TouchableOpacity
              style={[
                styles.btn,
                !(hasCoords || hasAddress) && styles.btnDisabled,
              ]}
              onPress={openWaze}
              disabled={!(hasCoords || hasAddress)}
            >
              <Text style={styles.btnText}>Waze</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.btn,
                !(hasCoords || hasAddress) && styles.btnDisabled,
              ]}
              onPress={openGoogleMaps}
              disabled={!(hasCoords || hasAddress)}
            >
              <Text style={styles.btnText}>Google Maps</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.editorCard}>
          <Text style={styles.sectionTitle}>Location</Text>
          <TextInput
            placeholder="Title"
            value={title}
            onChangeText={(t) => onChange({ title: t })}
            style={styles.input}
          />
          <TextInput
            placeholder="Address"
            value={address}
            onChangeText={(t) => onChange({ address: t })}
            style={styles.input}
          />
          <View style={styles.row}>
            <TouchableOpacity
              style={styles.pickBtn}
              onPress={useGps}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#7B2EFF" />
              ) : (
                <Text style={styles.pickBtnText}>Use GPS</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.pickBtn, styles.clearBtn]}
              onPress={clearLocation}
            >
              <Text style={styles.clearText}>Clear</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  previewCard: {
    backgroundColor: "#FAFAFA",
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: "#eee",
    gap: 8,
  },
  previewTitle: { fontWeight: "900", fontSize: 16, color: "#333" },
  previewSub: { fontWeight: "700", color: "#555" },
  editorCard: {
    backgroundColor: "#FAFAFA",
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: "#eee",
    gap: 10,
  },
  sectionTitle: { fontWeight: "900", color: "#333" },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    fontWeight: "700",
  },
  row: { flexDirection: "row", gap: 10 },
  pickBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: "#F3ECFF",
    borderWidth: 1,
    borderColor: "#7B2EFF",
    alignItems: "center",
  },
  pickBtnText: { fontWeight: "900", color: "#7B2EFF" },
  clearBtn: { flex: 0.45, backgroundColor: "#fff", borderColor: "#ddd" },
  clearText: { color: "#666", fontWeight: "900" },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: "#7B2EFF",
    alignItems: "center",
  },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: "#fff", fontWeight: "900" },
});
