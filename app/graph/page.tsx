import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { Dimensions, ScrollView, Text, View } from "react-native";
import { LineChart, PieChart } from "react-native-chart-kit";

const screenWidth = Dimensions.get("window").width;
const stageLabels = ["Wake", "Light", "Deep"];
const stageColors = ["#FF6B6B", "#4A90E2", "#34C759"];

export default function SleepGraphPage() {
    const { sleepData: sleepDataParam } = useLocalSearchParams();
    const [data, setData] = useState([]);

    useEffect(() => {
        if (sleepDataParam) {
            try {
                const parsed = JSON.parse(sleepDataParam);
                console.log(parsed)
                setData(parsed); // should be an array of sleep events
            } catch (error) {
                console.log("Error parsing sleepData:", error);
                setData([]);
            }
        }
    }, [sleepDataParam]);

    // Prepare LineChart data
    const labels = data.map((item) => item.timestamp.split("T")[1].slice(0, 5));
    const dataPoints = data.map((item) => item.stage_index);

    // Prepare PieChart data
    const stageCount = [0, 0, 0];
    data.forEach((item) => stageCount[item.stage_index]++);
    const pieData = stageCount.map((count, i) => ({
        name: stageLabels[i],
        population: count,
        color: stageColors[i],
        legendFontColor: "#333",
        legendFontSize: 14,
    }));

    return (
        <ScrollView style={{ flex: 1, backgroundColor: "#F5F9FF" }}>
            <View style={{ padding: 16 }}>
                <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: 20 }}>
                    Sleep Stage Timeline
                </Text>

                {/* Line Chart */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <LineChart
                        data={{
                            labels: labels,
                            datasets: [
                                {
                                    data: dataPoints,
                                    color: (opacity = 1) => `rgba(77, 150, 255, ${opacity})`,
                                    strokeWidth: 3,
                                },
                            ],
                        }}
                        width={Math.max(screenWidth, labels.length * 50)} // adjust width based on data length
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
                        style={{ marginVertical: 8, borderRadius: 20 }}
                        yLabelsOffset={20}
                        segments={2}
                        formatYLabel={(y) => stageLabels[Math.round(y)] || ""}
                    />
                </ScrollView>

                {/* Pie Chart */}
                <Text style={{ fontSize: 20, fontWeight: "600", marginTop: 30, marginBottom: 10 }}>
                    Sleep Stage Distribution
                </Text>
                <PieChart
                    data={pieData}
                    width={screenWidth - 32}
                    height={220}
                    chartConfig={{ color: (opacity = 1) => `rgba(0,0,0,${opacity})` }}
                    accessor="population"
                    backgroundColor="transparent"
                    paddingLeft="15"
                    absolute
                />

                {/* Raw Data */}
                <Text style={{ fontSize: 20, fontWeight: "600", marginTop: 30, marginBottom: 10 }}>
                    Sleep Events
                </Text>
                {data.map((da, idx) => (
                    <View
                        key={idx}
                        style={{ marginBottom: 8, padding: 10, backgroundColor: "#fff", borderRadius: 10 }}
                    >
                        <Text style={{ fontSize: 16, color: "#333" }}>
                            {idx + 1}. Time: {da.timestamp.split("T")[1]} | Stage: {da.stage} | Stage Index: {da.stage_index}
                        </Text>
                    </View>
                ))}
            </View>
        </ScrollView>
    );
}
