import * as Location from "expo-location";

export async function getCurrentLocation() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") {
    throw new Error("Location permission not granted");
  }

  const pos = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });

  const latitude = pos.coords.latitude;
  const longitude = pos.coords.longitude;

  // Optional: turn coords into a readable address
  let address = "";
  try {
    const res = await Location.reverseGeocodeAsync({ latitude, longitude });
    const a = res?.[0];
    if (a) {
      address = [a.street, a.name, a.city, a.region, a.country]
        .filter(Boolean)
        .join(", ");
    }
  } catch {}

  return { latitude, longitude, address };
}
