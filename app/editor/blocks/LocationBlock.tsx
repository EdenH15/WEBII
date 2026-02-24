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

export type LocationValue = {
  title: string;
  address?: string;
  latitude?: number;
  longitude?: number;
};

type Props = {
  isPreview: boolean;
  value: LocationValue;
  onChange: (patch: Partial<LocationValue>) => void;
};

export default function LocationBlock({ isPreview, value, onChange }: Props) {
  const title = value.title ?? "";
  const address = value.address ?? "";
  const lat = value.latitude;
  const lng = value.longitude;

  const hasCoords = typeof lat === "number" && typeof lng === "number";
  const hasAddress = address.trim().length > 0;

  const [loading, setLoading] = React.useState(false);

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

  const clearLocation = () => {
    onChange({
      latitude: undefined,
      longitude: undefined,
      // לא מוחקים address כדי שתוכלי לשנות ידנית
    });
  };

  const openWaze = () => {
    // אם יש קואורדינטות - הכי טוב
    if (hasCoords) {
      const url = `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;
      Linking.openURL(url).catch(() =>
        Alert.alert("Error", "Couldn't open Waze"),
      );
      return;
    }

    // אם אין קואורדינטות אבל יש כתובת - עדיין אפשר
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

  const openGoogleMaps = () => {
    if (hasCoords) {
      const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
      Linking.openURL(url).catch(() =>
        Alert.alert("Error", "Couldn't open Google Maps"),
      );
      return;
    }

    if (hasAddress) {
      const q = encodeURIComponent(address);
      const url = `https://www.google.com/maps/search/?api=1&query=${q}`;
      Linking.openURL(url).catch(() =>
        Alert.alert("Error", "Couldn't open Google Maps"),
      );
      return;
    }

    Alert.alert("No location", "Use GPS or type an address first.");
  };

  return (
    <View style={{ gap: 12 }}>
      {/* ===== PREVIEW ===== */}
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
              activeOpacity={0.9}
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
              activeOpacity={0.9}
            >
              <Text style={styles.btnText}>Google Maps</Text>
            </TouchableOpacity>
          </View>

          {!(hasCoords || hasAddress) && (
            <Text style={styles.hint}>No location selected.</Text>
          )}
        </View>
      ) : (
        /* ===== EDIT ===== */
        <View style={styles.editorCard}>
          <Text style={styles.sectionTitle}>Location</Text>

          <TextInput
            placeholder="Title (e.g. Wedding Hall)"
            value={title}
            onChangeText={(t) => onChange({ title: t })}
            style={styles.input}
          />

          <TextInput
            placeholder="Address (optional) - you can type any address"
            value={address}
            onChangeText={(t) => onChange({ address: t })}
            style={styles.input}
          />

          <View style={styles.row}>
            <TouchableOpacity
              style={[styles.pickBtn, loading && styles.btnDisabled]}
              onPress={useGps}
              activeOpacity={0.9}
              disabled={loading}
            >
              {loading ? (
                <View
                  style={{
                    flexDirection: "row",
                    gap: 10,
                    alignItems: "center",
                  }}
                >
                  <ActivityIndicator />
                  <Text style={styles.pickBtnText}>Getting GPS…</Text>
                </View>
              ) : (
                <Text style={styles.pickBtnText}>
                  {hasCoords ? "Update from GPS" : "Use current GPS location"}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.pickBtn,
                styles.clearBtn,
                !hasCoords && styles.btnDisabled,
              ]}
              onPress={clearLocation}
              activeOpacity={0.9}
              disabled={!hasCoords}
            >
              <Text style={[styles.pickBtnText, styles.clearText]}>Clear</Text>
            </TouchableOpacity>
          </View>

          {(hasCoords || hasAddress) && (
            <View style={styles.infoBox}>
              {!!address && <Text style={styles.infoText}>{address}</Text>}
              {hasCoords && (
                <Text style={styles.coords}>
                  {lat!.toFixed(6)}, {lng!.toFixed(6)}
                </Text>
              )}

              <View style={[styles.row, { marginTop: 10 }]}>
                <TouchableOpacity
                  style={styles.btn}
                  onPress={openWaze}
                  activeOpacity={0.9}
                >
                  <Text style={styles.btnText}>Waze</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.btn}
                  onPress={openGoogleMaps}
                  activeOpacity={0.9}
                >
                  <Text style={styles.btnText}>Google Maps</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  /* preview */
  previewCard: {
    backgroundColor: "#FAFAFA",
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: "#eee",
    gap: 8,
  },
  previewTitle: {
    fontWeight: "900",
    fontSize: 16,
    color: "#333",
  },
  previewSub: {
    fontWeight: "700",
    color: "#555",
  },
  hint: {
    marginTop: 6,
    color: "#777",
    fontWeight: "700",
    textAlign: "center",
  },

  /* edit */
  editorCard: {
    backgroundColor: "#FAFAFA",
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: "#eee",
    gap: 10,
    width: "100%",
  },
  sectionTitle: {
    fontWeight: "900",
    color: "#333",
  },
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
    justifyContent: "center",
  },
  pickBtnText: {
    fontWeight: "900",
    color: "#7B2EFF",
  },

  clearBtn: {
    flex: 0.45,
    backgroundColor: "#fff",
    borderColor: "#ddd",
  },
  clearText: {
    color: "#666",
  },

  infoBox: {
    marginTop: 2,
    padding: 12,
    borderRadius: 14,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    gap: 6,
  },
  infoText: {
    fontWeight: "800",
    color: "#333",
  },
  coords: {
    fontWeight: "800",
    color: "#777",
  },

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
