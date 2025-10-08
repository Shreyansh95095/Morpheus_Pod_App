import axios from "axios";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, Animated, Text, TouchableOpacity, View } from "react-native";
import env from 'dotenv';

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

  // --- Fetch sleep data from backend and send to next page ---
  const handleConnection = async () => {
    console.log("sending request...");

    try {
      const response = await axios.get("http://10.28.68.147/api/sleep-data", {
        responseType: "text", // ensures Axios treats it as text
      });

      // Parse the text into JSON
      const data = JSON.parse(response.data);
      // console.log("Parsed data:", data.timeline);

      if (data.timeline) {
        router.push({
          pathname: "/graph/page",
          params: { sleepData: JSON.stringify(data.timeline) },
        });
      } else {
        throw new Error("Timeline data is missing");
      }
    } catch (error) {
      console.log("Connection error:", error);
      Alert.alert("Connection Failed", "Could not fetch sleep data.");
    }
  };



  const redirect = () => {
    handleConnection();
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
