import { resolvePickedLocation } from "@/utils/locationPicker";
import * as Location from "expo-location";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Keyboard,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import MapView, { MapPressEvent, Marker, Region } from "react-native-maps";

/**
 * ✅ Nominatim (OpenStreetMap) - Free
 * IMPORTANT: Put a real email here (recommended by Nominatim usage policy).
 */
const NOMINATIM_EMAIL = "eden@example.com";

// Israel bounding box for Nominatim viewbox (left,top,right,bottom) = (lon,lat,lon,lat)
const ISRAEL_VIEWBOX = "34.2,33.4,35.9,29.3";
const LANG = "he,en";

type NominatimSearchItem = {
  place_id: number | string;
  lat: string;
  lon: string;
  display_name: string;
  address?: {
    road?: string;
    house_number?: string;
    neighbourhood?: string;
    suburb?: string;
    city?: string;
    town?: string;
    village?: string;
    state?: string;
    country?: string;
    postcode?: string;
  };
};

type Suggestion = {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
};

type NominatimReverse = {
  display_name?: string;
  address?: {
    road?: string;
    house_number?: string;
    neighbourhood?: string;
    suburb?: string;
    city?: string;
    town?: string;
    village?: string;
    state?: string;
    country?: string;
    postcode?: string;
  };
};

function formatFromNominatimAddress(a?: NominatimSearchItem["address"]) {
  if (!a) return "";
  const city = a.city || a.town || a.village || a.suburb || "";
  const street = a.road || "";
  const house = a.house_number || "";
  const neigh = a.neighbourhood || "";
  const country = a.country || "";

  const line1 = [street, house].filter(Boolean).join(" ").trim();
  const line2 = [city, neigh].filter(Boolean).join(", ").trim();

  return [line1, line2, country].filter(Boolean).join(" • ").trim();
}

function safeFixed(n: number, digits = 6) {
  if (!Number.isFinite(n)) return "";
  return n.toFixed(digits);
}

async function nominatimSearch(q: string): Promise<Suggestion[]> {
  const url =
    "https://nominatim.openstreetmap.org/search" +
    `?format=jsonv2&limit=8&addressdetails=1&dedupe=1` +
    `&countrycodes=il&viewbox=${encodeURIComponent(ISRAEL_VIEWBOX)}&bounded=1` +
    `&accept-language=${encodeURIComponent(LANG)}` +
    `&email=${encodeURIComponent(NOMINATIM_EMAIL)}` +
    `&q=${encodeURIComponent(q)}`;

  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "Accept-Language": LANG,
    },
  });

  if (!res.ok) throw new Error("Nominatim search failed");

  const data = (await res.json()) as NominatimSearchItem[];
  const arr = Array.isArray(data) ? data : [];

  return arr.map((it, idx) => {
    const latitude = Number(it.lat);
    const longitude = Number(it.lon);

    const label =
      formatFromNominatimAddress(it.address) ||
      it.display_name ||
      `${safeFixed(latitude, 5)}, ${safeFixed(longitude, 5)}`;

    return {
      id: String(it.place_id ?? `${latitude}-${longitude}-${idx}`),
      label,
      latitude,
      longitude,
    };
  });
}

async function nominatimReverse(lat: number, lon: number): Promise<string> {
  const url =
    "https://nominatim.openstreetmap.org/reverse" +
    `?format=jsonv2&lat=${encodeURIComponent(String(lat))}&lon=${encodeURIComponent(
      String(lon),
    )}` +
    `&zoom=18&addressdetails=1` +
    `&accept-language=${encodeURIComponent(LANG)}` +
    `&email=${encodeURIComponent(NOMINATIM_EMAIL)}`;

  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "Accept-Language": LANG,
    },
  });

  if (!res.ok) throw new Error("Nominatim reverse failed");

  const data = (await res.json()) as NominatimReverse;

  // Build a nice label similar to search formatting
  const a = data.address;
  const label =
    formatFromNominatimAddress(a as any) ||
    data.display_name ||
    `${safeFixed(lat, 6)}, ${safeFixed(lon, 6)}`;

  return label;
}

export default function ModalPickLocation() {
  const [region, setRegion] = useState<Region | null>(null);
  const [picked, setPicked] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [address, setAddress] = useState<string>("");

  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);

  const timerRef = useRef<any>(null);
  const reqIdRef = useRef(0);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === "granted") {
          const pos = await Location.getCurrentPositionAsync({});
          const { latitude, longitude } = pos.coords;

          setRegion({
            latitude,
            longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          });

          setPicked({ latitude, longitude });

          // Optional: show initial address
          try {
            const label = await nominatimReverse(latitude, longitude);
            setAddress(label);
          } catch {}
          return;
        }
      } catch {}

      // fallback: Israel center-ish (Tel Aviv)
      setRegion({
        latitude: 32.0853,
        longitude: 34.7818,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
    })();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const searchAddress = (text: string) => {
    setQuery(text);

    if (timerRef.current) clearTimeout(timerRef.current);

    const q = text.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }

    timerRef.current = setTimeout(async () => {
      const myReqId = ++reqIdRef.current;
      setLoading(true);

      try {
        const results = await nominatimSearch(q);

        // ignore stale responses
        if (myReqId !== reqIdRef.current) return;

        setSuggestions(results);
      } catch {
        if (myReqId !== reqIdRef.current) return;
        setSuggestions([]);
      } finally {
        if (myReqId === reqIdRef.current) setLoading(false);
      }
    }, 350);
  };

  const onPickSuggestion = async (s: Suggestion) => {
    const latitude = s.latitude;
    const longitude = s.longitude;

    setPicked({ latitude, longitude });
    setSuggestions([]);
    Keyboard.dismiss();

    setRegion((prev) => ({
      latitude,
      longitude,
      latitudeDelta: prev?.latitudeDelta ?? 0.01,
      longitudeDelta: prev?.longitudeDelta ?? 0.01,
    }));

    // Make address consistent with coordinates (reverse from Nominatim)
    try {
      const label = await nominatimReverse(latitude, longitude);
      setAddress(label);
      setQuery(label);
    } catch {
      setAddress(s.label);
      setQuery(s.label);
    }
  };

  const onMapPress = async (e: MapPressEvent) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;

    setPicked({ latitude, longitude });
    setSuggestions([]);

    try {
      const label = await nominatimReverse(latitude, longitude);
      setAddress(label);
      setQuery(label);
    } catch {
      setAddress(`${safeFixed(latitude, 6)}, ${safeFixed(longitude, 6)}`);
      setQuery(`${safeFixed(latitude, 6)}, ${safeFixed(longitude, 6)}`);
    }
  };

  const confirm = () => {
    if (!picked) {
      Alert.alert("Pick a location", "Tap on the map or search an address.");
      return;
    }

    resolvePickedLocation({
      latitude: picked.latitude,
      longitude: picked.longitude,
      address: address || query || undefined,
    });

    router.back();
  };

  const cancel = () => {
    resolvePickedLocation(null);
    router.back();
  };

  if (!region) return null;

  return (
    <View style={styles.container}>
      <MapView style={styles.map} region={region} onPress={onMapPress}>
        {picked && <Marker coordinate={picked} />}
      </MapView>

      {/* Search overlay */}
      <View style={styles.searchBar}>
        <TextInput
          value={query}
          onChangeText={searchAddress}
          placeholder="חפשי כתובת / מקום…"
          placeholderTextColor="#999"
          style={styles.searchInput}
        />
        {loading && <ActivityIndicator />}
      </View>

      {suggestions.length > 0 && (
        <View style={styles.suggestions}>
          <FlatList
            keyboardShouldPersistTaps="handled"
            data={suggestions}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.suggestionItem}
                onPress={() => onPickSuggestion(item)}
              >
                <Text numberOfLines={2} style={styles.suggestionText}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      <View style={styles.bottom}>
        <Text style={styles.title}>Tap to choose location</Text>
        {!!address && <Text style={styles.sub}>{address}</Text>}

        <View style={styles.row}>
          <TouchableOpacity style={[styles.btn, styles.ghost]} onPress={cancel}>
            <Text style={styles.btnTextGhost}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btn} onPress={confirm}>
            <Text style={styles.btnText}>Confirm</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },

  bottom: {
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.08)",
    backgroundColor: "white",
  },
  title: { fontWeight: "900", fontSize: 16, marginBottom: 6 },
  sub: { color: "#555", fontWeight: "700", marginBottom: 10 },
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

  searchBar: {
    position: "absolute",
    top: 50,
    left: 12,
    right: 12,
    zIndex: 20,
    elevation: 20,
    backgroundColor: "white",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.12)",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchInput: { flex: 1, fontWeight: "700" },

  suggestions: {
    position: "absolute",
    top: 110,
    left: 12,
    right: 12,
    maxHeight: 240,
    backgroundColor: "white",
    borderRadius: 12,
    zIndex: 21,
    elevation: 21,
    borderWidth: 1,
    borderColor: "#eee",
    overflow: "hidden",
  },
  suggestionItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  suggestionText: { fontWeight: "700", color: "#222" },
});
