import { useRouter } from "expo-router";
import React from "react";
import { Animated, Text, TouchableOpacity, View } from "react-native";
export default function Index() {
  const scaleAnim = new Animated.Value(1);
  const router = useRouter();

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 100,
      useNativeDriver: true,
    }).start();
  };


  const redirect = () => {
    router.replace("/graph/page");
  }
  const handleConnection = async () => {
    try {
      const res = await fetch("http://10.28.68.147", { method: "GET" });
      const data = await res.text();
      console.log(data);
    } catch (error) {
      console.log("Connection error:", error);
    }
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#EAF3FF",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={redirect}
          style={{
            backgroundColor: "#4A90E2",
            paddingVertical: 16,
            paddingHorizontal: 50,
            borderRadius: 35,
            shadowColor: "#4A90E2",
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.3,
            shadowRadius: 10,
            elevation: 8,
          }}
        >
          <Text
            style={{
              color: "white",
              fontSize: 20,
              fontWeight: "700",
              textTransform: "uppercase",
              letterSpacing: 1,
              textAlign: "center",
            }}
          >
            Connect
          </Text>
        </TouchableOpacity>
      </Animated.View>

      <Text
        style={{
          marginTop: 30,
          fontSize: 14,
          color: "#555",
          fontStyle: "italic",
        }}
      >
        Tap to connect with the device
      </Text>
    </View>
  );
}
