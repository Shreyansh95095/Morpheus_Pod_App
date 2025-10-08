import axios from "axios";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Button, Dimensions, ScrollView, Text, View } from "react-native";
import { LineChart, PieChart } from "react-native-chart-kit";
// import { GEMINI_API_KEY } from "@env";

const screenWidth = Dimensions.get("window").width;
const stageLabels = ["Wake", "Light", "Deep"];
const stageColors = ["#FF6B6B", "#4A90E2", "#34C759"];

export default function SleepGraphPage() {
    const { sleepData: sleepDataParam } = useLocalSearchParams();
    const [data, setData] = useState([]);
    const [suggestion, setSuggestion] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (sleepDataParam) {
            try {
                const parsed = JSON.parse(sleepDataParam);
                setData(parsed);
            } catch (error) {
                console.log("Error parsing sleepData:", error);
                setData([]);
            }
        }
    }, [sleepDataParam]);

    // LineChart data
    const labels = data.map((item) => item.timestamp.split("T")[1].slice(0, 5));
    const dataPoints = data.map((item) => item.stage_index);

    // PieChart data
    const stageCount = [0, 0, 0];
    data.forEach((item) => stageCount[item.stage_index]++);
    const pieData = stageCount.map((count, i) => ({
        name: stageLabels[i],
        population: count,
        color: stageColors[i],
        legendFontColor: "#333",
        legendFontSize: 14,
    }));

    // Function to get suggestion from OpenAI
   const getSuggestion = async () => {
    if (data.length === 0) return;

    setLoading(true);
    try {
        const apiKey = "AIzaSyBnODB-3nH3fwqsSHucxMkvnmsyiJCMy1g";
        const prompt = `
        You are a sleep expert. Here is the user's sleep data:
        ${JSON.stringify(data)}

        Provide a concise plain text suggestion for improving sleep quality.
        `;

        const response = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
            {
                contents: [
                    {
                        parts: [
                            { text: prompt }
                        ]
                    }
                ]
            },
            {
                headers: {
                    "Content-Type": "application/json",
                }
            }
        );

        const text = response.data.candidates[0]?.content?.parts[0]?.text?.trim() || "No suggestion received.";
        setSuggestion(text);
    } catch (error) {
        console.log("Error fetching suggestion:", error?.response?.data || error.message);
        setSuggestion("Failed to get suggestion. Try again.");
    } finally {
        setLoading(false);
    }
};


    return (
        <ScrollView style={{ flex: 1, backgroundColor: "#F5F9FF" }} contentContainerStyle={{ padding: 16 }}>
            <Text style={{ fontSize: 20, fontWeight: "bold", marginBottom: 16, marginTop: 20, textAlign: "center" }}>
                Sleep Analysis
            </Text>

            {/* Scrollable Line Chart */}
            {dataPoints.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <LineChart
                        data={{
                            labels,
                            datasets: [
                                {
                                    data: dataPoints,
                                    color: () => "#4A90E2",
                                    strokeWidth: 3,
                                },
                            ],
                        }}
                        width={Math.max(screenWidth, labels.length * 60)}
                        height={250}
                        yAxisInterval={1}
                        formatYLabel={(yValue) => stageLabels[yValue]}
                        chartConfig={{
                            backgroundColor: "#F5F9FF",
                            backgroundGradientFrom: "#F5F9FF",
                            backgroundGradientTo: "#E0F0FF",
                            decimalPlaces: 0,
                            color: (opacity = 1) => `rgba(74, 144, 226, ${opacity})`,
                            labelColor: (opacity = 1) => `rgba(0,0,0,${opacity})`,
                            propsForDots: { r: "4", strokeWidth: "2", stroke: "#4A90E2" },
                        }}
                        bezier
                        style={{ marginVertical: 8, borderRadius: 16 }}
                    />
                </ScrollView>
            )}

            {/* Pie Chart */}
            {pieData.length > 0 && (
                <PieChart
                    data={pieData}
                    width={screenWidth}
                    height={250}
                    chartConfig={{
                        color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                    }}
                    accessor="population"
                    backgroundColor="transparent"
                    paddingLeft="15"
                    absolute
                    style={{ margin: 16 }}
                />
            )}

            {/* Get Suggestion Button */}
            <View style={{ marginVertical: 20 }}>
                <Button title="Get Sleep Suggestion" onPress={getSuggestion} color="#4A90E2" />
            </View>

            {/* Loading Indicator */}
            {loading && <ActivityIndicator size="large" color="#4A90E2" style={{ marginVertical: 10 }} />}

            {/* Display Suggestion */}
            {suggestion ? (
                <Text style={{ marginTop: 16, fontSize: 16, color: "#333" }}>{suggestion}</Text>
            ) : null}
        </ScrollView>
    );
}
