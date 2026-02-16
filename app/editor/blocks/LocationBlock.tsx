import { setLocationPickerResolver } from "@/utils/locationPicker";
import { router } from "expo-router";
import React from "react";
import {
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

type PickedLocation = {
  latitude: number;
  longitude: number;
  address?: string;
};

const openLocationPicker = () =>
  new Promise<PickedLocation | null>((resolve) => {
    setLocationPickerResolver(resolve);
    router.push("/modal-pick-location");
  });

export default function LocationBlock({ isPreview, value, onChange }: Props) {
  const title = value.title ?? "";
  const address = value.address ?? "";
  const lat = value.latitude;
  const lng = value.longitude;

  const hasCoords = typeof lat === "number" && typeof lng === "number";

  const pick = async () => {
    const picked = await openLocationPicker();
    if (!picked) return;

    onChange({
      latitude: picked.latitude,
      longitude: picked.longitude,
      address: picked.address || "",
    });
  };

  const openWaze = () => {
    if (!hasCoords) {
      Alert.alert("No location", "Pick a location first.");
      return;
    }

    const url = `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;
    Linking.openURL(url).catch(() =>
      Alert.alert("Error", "Couldn't open Waze"),
    );
  };

  const openGoogleMaps = () => {
    if (!hasCoords) {
      Alert.alert("No location", "Pick a location first.");
      return;
    }

    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    Linking.openURL(url).catch(() =>
      Alert.alert("Error", "Couldn't open Google Maps"),
    );
  };

  return (
    <View style={{ gap: 12 }}>
      {/* ===== PREVIEW ===== */}
      {isPreview ? (
        <View style={styles.previewCard}>
          <Text style={styles.previewTitle}>{title || "Location"}</Text>
          {!!address && <Text style={styles.previewSub}>{address}</Text>}

          <View style={styles.row}>
            <TouchableOpacity
              style={[styles.btn, !hasCoords && styles.btnDisabled]}
              onPress={openWaze}
              disabled={!hasCoords}
              activeOpacity={0.9}
            >
              <Text style={styles.btnText}>Waze</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btn, !hasCoords && styles.btnDisabled]}
              onPress={openGoogleMaps}
              disabled={!hasCoords}
              activeOpacity={0.9}
            >
              <Text style={styles.btnText}>Google Maps</Text>
            </TouchableOpacity>
          </View>

          {!hasCoords && <Text style={styles.hint}>No location selected.</Text>}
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

          <TouchableOpacity
            style={styles.pickBtn}
            onPress={pick}
            activeOpacity={0.9}
          >
            <Text style={styles.pickBtnText}>
              {hasCoords ? "Change location" : "Pick location"}
            </Text>
          </TouchableOpacity>

          {hasCoords && (
            <View style={styles.infoBox}>
              {!!address && <Text style={styles.infoText}>{address}</Text>}
              <Text style={styles.coords}>
                {lat!.toFixed(6)}, {lng!.toFixed(6)}
              </Text>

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
  pickBtn: {
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: "#F3ECFF",
    borderWidth: 1,
    borderColor: "#7B2EFF",
    alignItems: "center",
  },
  pickBtnText: {
    fontWeight: "900",
    color: "#7B2EFF",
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

  /* shared */
  row: { flexDirection: "row", gap: 10 },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: "#7B2EFF",
    alignItems: "center",
  },
  btnDisabled: { opacity: 0.5 },
  btnText: { color: "#fff", fontWeight: "900" },
});
