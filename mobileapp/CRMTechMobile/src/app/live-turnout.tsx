import * as signalR from "@microsoft/signalr";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface TurnoutStat {
  boothId: number | string;
  percentage: number;
  votedCount: number;
  totalVoters: number;
  timestamp: string;
}

export default function LiveTurnoutTrackerScreen() {
  const router = useRouter();
  const [turnoutData, setTurnoutData] = useState<Record<string, TurnoutStat>>(
    {},
  );
  const [isConnected, setIsConnected] = useState(false);

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync("token");
    await SecureStore.deleteItemAsync("refreshToken");
    router.replace("/");
  };

  useEffect(() => {
    let connection: signalR.HubConnection | null = null;

    const startSignalR = async () => {
      const token = await SecureStore.getItemAsync("token");

      const HUB_URL = "http://192.168.1.8:7076/hubs/turnout";

      connection = new signalR.HubConnectionBuilder()
        .withUrl(HUB_URL, {
          accessTokenFactory: () => token || "",
        })
        .withAutomaticReconnect()
        .build();

      connection
        .start()
        .then(() => setIsConnected(true))
        .catch((err) => console.error("SignalR Connection Error:", err));

      connection.on("ReceiveGlobalTurnoutUpdate", (data: TurnoutStat) => {
        setTurnoutData((prev) => ({
          ...prev,
          [data.boothId]: data,
        }));
      });
    };

    startSignalR();

    return () => {
      if (connection) {
        connection.stop();
      }
    };
  }, []);

  const boothList = Object.values(turnoutData);

  const renderBoothCard = ({ item }: { item: TurnoutStat }) => {
    const isHighTurnout = item.percentage > 60;
    const progressColor = isHighTurnout ? "#2e7d32" : "#f57c00";

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.boothTitle}>Booth #{item.boothId}</Text>
          <View style={styles.percentageBadge}>
            <Text style={styles.percentageText}>{item.percentage}%</Text>
          </View>
        </View>

        {/* Custom Native Progress Bar */}
        <View style={styles.progressBackground}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.min(item.percentage, 100)}%`,
                backgroundColor: progressColor,
              },
            ]}
          />
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.footerText}>
            Voted: {item.votedCount} / {item.totalVoters}
          </Text>
          <Text style={styles.footerText}>
            {new Date(item.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Bar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.homeBtn}
            onPress={() => router.push("/home")}
          >
            <Text style={styles.homeIcon}>🏠</Text>
          </TouchableOpacity>
          <View>
            <View style={styles.titleRow}>
              <Text style={styles.headerTitle}>Live Turnout</Text>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: isConnected ? "#2e7d32" : "#d32f2f" },
                ]}
              />
            </View>
            <Text style={styles.headerSubtitle}>
              {isConnected ? "LIVE WEBSOCKET STREAM" : "CONNECTING..."}
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Main Content Area */}
      {boothList.length === 0 ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator
            size="large"
            color="#ff7e5f"
            style={styles.spinner}
          />
          <Text style={styles.emptyTitle}>Waiting for polling activity...</Text>
          <Text style={styles.emptySub}>
            Real-time turnout updates from polling booths will stream here
            automatically.
          </Text>
        </View>
      ) : (
        <FlatList
          data={boothList}
          keyExtractor={(item) => item.boothId.toString()}
          renderItem={renderBoothCard}
          contentContainerStyle={styles.listContent}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f6f9",
  },
  header: {
    backgroundColor: "#ff7e5f",
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 4,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  homeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  homeIcon: {
    fontSize: 18,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  headerSubtitle: {
    color: "rgba(255, 255, 255, 0.8)",
    fontSize: 10,
    fontWeight: "600",
  },
  logoutBtn: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.7)",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  logoutText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },
  spinner: {
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 6,
  },
  emptySub: {
    fontSize: 13,
    color: "#777",
    textAlign: "center",
    lineHeight: 18,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  boothTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#222",
  },
  percentageBadge: {
    backgroundColor: "#d32f2f",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  percentageText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  progressBackground: {
    height: 10,
    backgroundColor: "#e9ecef",
    borderRadius: 5,
    overflow: "hidden",
    marginBottom: 10,
  },
  progressFill: {
    height: "100%",
    borderRadius: 5,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: {
    fontSize: 12,
    color: "#666",
  },
});
