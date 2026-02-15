import { resolvePickedLocation } from "@/utils/locationPicker";
import { router } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    Linking,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function ModalPickLocationWeb() {
  const [query, setQuery] = useState("");

  const cancel = () => {
    resolvePickedLocation(null);
    router.back();
  };

  const confirm = async () => {
    const q = query.trim();
    if (!q) {
      Alert.alert("Pick a location", "Type an address to search.");
      return;
    }

    // Web fallback: פותח חיפוש במפות (ללא API Key), ואז מחזיר null לאפליקציה
    // (כי בלי שירות Geocoding אמיתי אי אפשר להחזיר lat/lng בצורה אמינה וחינמית)
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
    try {
      await Linking.openURL(url);
    } catch {}

    Alert.alert(
      "Web notice",
      "Location picking with map is available on mobile. On web we opened Google Maps search.",
    );

    // אם את רוצה “לחייב” מובייל בלבד: פשוט תחזירי null וסגרי.
    resolvePickedLocation(null);
    router.back();
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Pick location (Web)</Text>
        <Text style={styles.sub}>
          Location picking with a map is available on mobile. On web you can
          search an address and we’ll open it in Google Maps.
        </Text>

        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Type address…"
          placeholderTextColor="#999"
          style={styles.input}
        />

        <View style={styles.row}>
          <TouchableOpacity style={[styles.btn, styles.ghost]} onPress={cancel}>
            <Text style={styles.btnTextGhost}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btn} onPress={confirm}>
            <Text style={styles.btnText}>Search</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
    backgroundColor: "white",
  },
  card: {
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.12)",
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  title: { fontWeight: "900", fontSize: 18 },
  sub: { fontWeight: "600", color: "#555" },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    padding: 12,
    fontWeight: "700",
  },
  row: { flexDirection: "row", gap: 10 },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: "#7B2EFF",
  },
  btnText: { color: "white", fontWeight: "900" },
  ghost: { backgroundColor: "#F3ECFF" },
  btnTextGhost: { color: "#4B1DB3", fontWeight: "900" },
});
