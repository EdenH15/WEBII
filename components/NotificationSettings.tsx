import {
    getUserPreferences,
    updateUserPreferences,
} from "@/services/authService";
import { auth } from "@/services/firebase";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    StyleSheet,
    Switch,
    Text,
    View,
} from "react-native";

export default function NotificationSettings() {
  const [isEnabled, setIsEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // טעינת ההגדרות הקיימות מה-Firestore
  useEffect(() => {
    async function loadSettings() {
      const user = auth.currentUser;
      if (user) {
        try {
          const prefs = await getUserPreferences(user.uid);
          // אם קיים ערך במסד הנתונים, נשתמש בו (ברירת מחדל היא true)
          if (prefs && typeof prefs.notificationsEnabled === "boolean") {
            setIsEnabled(prefs.notificationsEnabled);
          }
        } catch (error) {
          console.error("Failed to load notification settings:", error);
        }
      }
      setLoading(false);
    }
    loadSettings();
  }, []);

  // שינוי הגדרת ההתראות (Mute/Unmute)
  const toggleSwitch = async () => {
    const user = auth.currentUser;
    if (!user) return;

    const newValue = !isEnabled;
    setUpdating(true);

    try {
      await updateUserPreferences(user.uid, {
        notificationsEnabled: newValue,
      });
      setIsEnabled(newValue);
    } catch (error) {
      Alert.alert("Error", "Could not update notification settings.");
      console.error(error);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 20 }} color="#7B2EFF" />;
  }

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.textContainer}>
          <Text style={styles.title}>Push Notifications</Text>
          <Text style={styles.subtitle}>
            {isEnabled
              ? "You will get an alert for every new response."
              : "Notifications are muted."}
          </Text>
        </View>

        {updating ? (
          <ActivityIndicator
            size="small"
            color="#7B2EFF"
            style={{ marginRight: 10 }}
          />
        ) : (
          <Switch
            trackColor={{ false: "#767577", true: "#F3ECFF" }}
            thumbColor={isEnabled ? "#7B2EFF" : "#f4f3f4"}
            ios_backgroundColor="#3e3e3e"
            onValueChange={toggleSwitch}
            value={isEnabled}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "white",
    borderRadius: 22,
    padding: 20,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: "#eee",
    width: "100%",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  textContainer: {
    flex: 1,
    marginRight: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: "900",
    color: "#222",
  },
  subtitle: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
    fontWeight: "600",
  },
  noDataText: {
    textAlign: "center",
    color: "#999",
    marginVertical: 10,
  },
});
