import type { Page } from "@/services/pagesService";
import React from "react";
import {
  Image,
  Linking,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function PublicLanding({ page }: { page: Page }) {
  const blocks = Array.isArray(page.blocks) ? page.blocks : [];

  return (
    <ScrollView
      contentContainerStyle={{
        padding: 16,
        paddingTop: 36,
        backgroundColor: "#FFEFFF",
      }}
    >
      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 22,
          padding: 14,
          borderWidth: 1,
          borderColor: "#eee",
        }}
      >
        {blocks.map((b: any) => {
          if (b.type === "title" || b.type === "content") {
            return (
              <View key={b.id} style={{ marginBottom: 12 }}>
                <Text
                  style={{
                    fontWeight: b.type === "title" ? "900" : "700",
                    fontSize: b.type === "title" ? 22 : 16,
                  }}
                >
                  {b.text ?? ""}
                </Text>
              </View>
            );
          }

          if (b.type === "media" && b.uri) {
            return (
              <View key={b.id} style={{ marginBottom: 12 }}>
                <Image
                  source={{ uri: b.uri }}
                  style={{ width: "100%", height: 220, borderRadius: 14 }}
                  resizeMode="cover"
                />
              </View>
            );
          }

          if (b.type === "links" && Array.isArray(b.links)) {
            return (
              <View key={b.id} style={{ marginBottom: 12 }}>
                {b.links.map((l: any, idx: number) => (
                  <TouchableOpacity
                    key={idx}
                    onPress={() => l?.url && Linking.openURL(l.url)}
                    activeOpacity={0.9}
                  >
                    <Text
                      style={{
                        fontWeight: "900",
                        color: "#4B1DB3",
                        marginBottom: 8,
                      }}
                    >
                      {l?.label || l?.url || "Link"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            );
          }

          return null;
        })}
      </View>
    </ScrollView>
  );
}
