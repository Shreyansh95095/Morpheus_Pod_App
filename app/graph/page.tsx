import React, { useRef, useState } from "react";
import { Animated, Dimensions, Easing, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { LineChart, PieChart } from "react-native-chart-kit";

const screenWidth = Dimensions.get("window").width;

// --- Sleep data ---
const sleepData = {
    metadata: {
        total_epochs: 153,
        duration_hours: 1.275,
        start_time: "2024-01-01T22:00:00",
        end_time: "2024-01-01T23:16:00",
    },
    timeline: [
        { timestamp: "2024-01-01T22:00:00", stage: "Wake", stage_index: 0 },
        { timestamp: "2024-01-01T22:00:30", stage: "Light", stage_index: 1 },
        { timestamp: "2024-01-01T22:01:00", stage: "Light", stage_index: 1 },
        { timestamp: "2024-01-01T22:01:30", stage: "Deep", stage_index: 2 },
        { timestamp: "2024-01-01T22:02:00", stage: "Light", stage_index: 1 },
        { timestamp: "2024-01-01T22:02:30", stage: "Deep", stage_index: 2 },
        { timestamp: "2024-01-01T22:03:00", stage: "Deep", stage_index: 2 },
        { timestamp: "2024-01-01T22:03:30", stage: "Deep", stage_index: 2 },
        { timestamp: "2024-01-01T22:04:00", stage: "Deep", stage_index: 2 },
    ],
};

// Only three stages
const stageLabels = ["Wake", "Light", "Deep"];
const stageColors = ["#FF6B6B", "#4A90E2", "#34C759"]; // Colors for PieChart

export default function SleepGraphPage() {
    const [suggestionVisible, setSuggestionVisible] = useState(false);
    const slideAnim = useRef(new Animated.Value(0)).current; // 0 = hidden, 1 = visible

    const toggleSuggestion = () => {
        const toValue = suggestionVisible ? 0 : 1;
        Animated.timing(slideAnim, {
            toValue,
            duration: 400,
            easing: Easing.out(Easing.ease),
            useNativeDriver: false,
        }).start();
        setSuggestionVisible(!suggestionVisible);
    };

    const labels = sleepData.timeline.map((t) =>
        t.timestamp.split("T")[1].slice(0, 5)
    );
    const dataPoints = sleepData.timeline.map((t) => t.stage_index);

    // PieChart data
    const stageCount = [0, 0, 0];
    sleepData.timeline.forEach(t => stageCount[t.stage_index]++);
    const pieData = stageCount.map((count, i) => ({
        name: stageLabels[i],
        population: count,
        color: stageColors[i],
        legendFontColor: "#333",
        legendFontSize: 14,
    }));

    // Interpolate animated slide
    const bottomPosition = slideAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-250, 0], // hidden = -250, visible = 0
    });

    return (
        <View style={{ flex: 1, backgroundColor: "#F5F9FF" }}>
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: 200 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={{ paddingTop: 60, alignItems: "center", marginBottom: 20 }}>
                    <Text style={{ fontSize: 22, fontWeight: "700", color: "#333" }}>
                        Sleep Stage Timeline
                    </Text>
                </View>

                {/* Scrollable LineChart */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View>
                        <LineChart
                            data={{
                                labels: labels,
                                datasets: [{ data: dataPoints, color: (opacity = 1) => `rgba(77, 150, 255, ${opacity})`, strokeWidth: 3 }],
                            }}
                            width={screenWidth * 2}
                            height={260}
                            chartConfig={{
                                backgroundColor: "#fff",
                                backgroundGradientFrom: "#EAF3FF",
                                backgroundGradientTo: "#D6E6FF",
                                decimalPlaces: 0,
                                color: (opacity = 1) => `rgba(33, 64, 154, ${opacity})`,
                                labelColor: (opacity = 1) => `rgba(51, 51, 51, ${opacity})`,
                                propsForDots: { r: "5", strokeWidth: "2", stroke: "#fff" },
                            }}
                            bezier
                            style={{ marginVertical: 8, borderRadius: 20, marginHorizontal: 16 }}
                            withVerticalLabels={false}
                            yLabelsOffset={20}
                            segments={2}
                            formatYLabel={(y) => stageLabels[Math.round(y)] || ""}
                        />

                        {/* Custom time labels below each dot */}
                        <View style={{ flexDirection: "row", justifyContent: "space-between", width: screenWidth * 2, paddingHorizontal: 30, marginTop: -10 }}>
                            {labels.map((label, index) => (
                                <View key={index} style={{ width: (screenWidth * 2) / labels.length, alignItems: "center" }}>
                                    <Text style={{ fontSize: 10, color: "#555" }}>{label}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                </ScrollView>

                {/* PieChart */}
                <View style={{ marginTop: 30, alignItems: "center" }}>
                    <Text style={{ fontSize: 20, fontWeight: "600", color: "#333", marginBottom: 10 }}>
                        Sleep Stage Distribution
                    </Text>
                    <PieChart
                        data={pieData}
                        width={screenWidth - 40}
                        height={220}
                        chartConfig={{
                            color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                        }}
                        accessor="population"
                        backgroundColor="transparent"
                        paddingLeft="15"
                        absolute
                    />
                </View>

                {/* Metadata Summary */}
                <View style={{ marginTop: 20, alignItems: "center" }}>
                    <Text style={{ fontSize: 16, color: "#555" }}>
                        Total Duration: {sleepData.metadata.duration_hours} hrs
                    </Text>
                    <Text style={{ fontSize: 14, color: "#888" }}>
                        From {sleepData.metadata.start_time.split("T")[1]} — To {sleepData.metadata.end_time.split("T")[1]}
                    </Text>
                </View>
            </ScrollView>

            {/* Show / Hide Suggestion Button */}
            <TouchableOpacity
                onPress={toggleSuggestion}
                style={{
                    position: "absolute",
                    bottom: suggestionVisible ? 260 : 20, // move up if suggestion is visible
                    left: 20,
                    right: 20,
                    backgroundColor: "#4A90E2",
                    paddingVertical: 16,
                    borderRadius: 30,
                    alignItems: "center",
                    justifyContent: "center",
                    shadowColor: "#000",
                    shadowOpacity: 0.2,
                    shadowRadius: 8,
                    elevation: 8,
                }}
            >
                <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>
                    {suggestionVisible ? "Hide Suggestions" : "Show Suggestions"}
                </Text>
            </TouchableOpacity>

            {/* Animated Suggestion Container */}
            <Animated.View
                style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: bottomPosition,
                    height: 250,
                    backgroundColor: "#fff",
                    borderTopLeftRadius: 30,
                    borderTopRightRadius: 30,
                    padding: 20,
                    shadowColor: "#000",
                    shadowOpacity: 0.15,
                    shadowRadius: 8,
                    elevation: 10,
                }}
            >
                <ScrollView>
                    <Text style={{ fontSize: 18, fontWeight: "600", color: "#333", marginBottom: 8 }}>
                        Sleep Suggestions
                    </Text>
                    <Text style={{ fontSize: 15, lineHeight: 22, color: "#555" }}>
                        You achieved strong deep sleep cycles with minimal interruptions.
                        Maintain consistent bedtimes and reduce screen time before sleeping
                        to further improve rest quality. Keep up the good sleep habits!
                    </Text>
                </ScrollView>
            </Animated.View>
        </View>
    );
}
