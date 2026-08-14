import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import PartyVoteShareWidget from "../components/PartyVoteShareWidget";
import api from "../services/api";

interface DemographicStat {
  label: string;
  value: number;
}

interface DashboardStats {
  totalVoters: number;
  villageWiseVoters: DemographicStat[];
  genderDistribution: DemographicStat[];
  statusBreakdown: DemographicStat[];
  ageDemographics: DemographicStat[];
  casteWiseVoters: DemographicStat[];
}

const GENDER_COLORS: Record<string, string> = {
  Female: "#e91e63",
  Male: "#1976d2",
  Other: "#9c27b0",
  Unknown: "#757575",
};

const STATUS_COLORS: Record<string, string> = {
  Active: "#2e7d32",
  Additions: "#0288d1",
  Deleted: "#d32f2f",
  Shifted: "#f57c00",
};

const BAR_COLORS = [
  "#e65100",
  "#1976d2",
  "#2e7d32",
  "#8e24aa",
  "#d81b60",
  "#00838f",
  "#f57c00",
  "#c2185b",
];

export default function DataDashboardScreen() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedGraph, setSelectedGraph] = useState("ALL");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/Analytics/dashboard-stats");
        setStats(res.data);
      } catch (err) {
        console.error("Failed to load dashboard analytics:", err);
        setError("Failed to load dashboard analytics.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync("token");
    await SecureStore.deleteItemAsync("refreshToken");
    router.replace("/");
  };

  const graphOptions = [
    { id: "ALL", label: "All Overview" },
    { id: "PARTY", label: "Party Share" },
    { id: "VILLAGE", label: "Villages" },
    { id: "GENDER", label: "Gender" },
    { id: "STATUS", label: "Status" },
    { id: "CASTE", label: "Caste" },
    { id: "AGE", label: "Age" },
  ];

  const renderHorizontalBarList = (
    data: DemographicStat[] = [],
    customColors?: Record<string, string>,
  ) => {
    if (!data || data.length === 0) return null;
    const maxValue = Math.max(...data.map((item) => item.value), 1);

    return (
      <View style={styles.chartContainer}>
        {data.map((item, idx) => {
          const percentage = Math.round((item.value / maxValue) * 100);
          const barColor =
            customColors?.[item.label] || BAR_COLORS[idx % BAR_COLORS.length];

          return (
            <View key={`stat-${idx}`} style={styles.barRow}>
              <View style={styles.barLabelRow}>
                <Text style={styles.barLabel}>{item.label}</Text>
                <Text style={styles.barValue}>
                  {item.value.toLocaleString()}
                </Text>
              </View>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    { width: `${percentage}%`, backgroundColor: barColor },
                  ]}
                />
              </View>
            </View>
          );
        })}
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
            <Text style={styles.headerTitle}>Analytics Dashboard</Text>
            <Text style={styles.headerSubtitle}>GOA Assembly Constituency</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#ff7e5f" />
            <Text style={styles.loadingText}>
              Calculating electoral analytics...
            </Text>
          </View>
        ) : (
          <>
            {/* KPI Summary Banner */}
            <View style={styles.kpiCard}>
              <Text style={styles.kpiTitle}>TOTAL REGISTERED VOTERS</Text>
              <Text style={styles.kpiValue}>
                {stats?.totalVoters?.toLocaleString() || 0}
              </Text>
            </View>

            {/* Filter Chips Scroll */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterContainer}
            >
              {graphOptions.map((opt) => (
                <TouchableOpacity
                  key={opt.id}
                  style={[
                    styles.filterChip,
                    selectedGraph === opt.id && styles.filterChipActive,
                  ]}
                  onPress={() => setSelectedGraph(opt.id)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      selectedGraph === opt.id && styles.filterChipTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Analytics Widgets Grid */}

            {/* 1. Party Vote Share Widget */}
            {(selectedGraph === "ALL" || selectedGraph === "PARTY") && (
              <PartyVoteShareWidget />
            )}

            {/* 2. Village Wise Distribution */}
            {(selectedGraph === "ALL" || selectedGraph === "VILLAGE") && (
              <View style={styles.widgetCard}>
                <Text style={styles.widgetTitle}>
                  🏘️ Village-Wise Voters (Top 10)
                </Text>
                {renderHorizontalBarList(stats?.villageWiseVoters)}
              </View>
            )}

            {/* 3. Gender Demographics */}
            {(selectedGraph === "ALL" || selectedGraph === "GENDER") && (
              <View style={styles.widgetCard}>
                <Text style={styles.widgetTitle}>🚻 Gender Demographics</Text>
                {renderHorizontalBarList(
                  stats?.genderDistribution,
                  GENDER_COLORS,
                )}
              </View>
            )}

            {/* 4. Voter Status Breakdown */}
            {(selectedGraph === "ALL" || selectedGraph === "STATUS") && (
              <View style={styles.widgetCard}>
                <Text style={styles.widgetTitle}>
                  📊 Voter Status Breakdown
                </Text>
                {renderHorizontalBarList(stats?.statusBreakdown, STATUS_COLORS)}
              </View>
            )}

            {/* 5. Age Demographics */}
            {(selectedGraph === "ALL" || selectedGraph === "AGE") && (
              <View style={styles.widgetCard}>
                <Text style={styles.widgetTitle}>📈 Age Group Analysis</Text>
                {renderHorizontalBarList(stats?.ageDemographics)}
              </View>
            )}

            {/* 6. Caste Wise Representation */}
            {(selectedGraph === "ALL" || selectedGraph === "CASTE") && (
              <View style={styles.widgetCard}>
                <Text style={styles.widgetTitle}>
                  👥 Caste Wise Representation
                </Text>
                {renderHorizontalBarList(stats?.casteWiseVoters)}
              </View>
            )}
          </>
        )}
      </ScrollView>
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
    shadowColor: "#e65100",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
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
  headerTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  headerSubtitle: {
    color: "rgba(255, 255, 255, 0.8)",
    fontSize: 11,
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
  scrollContent: {
    padding: 16,
  },
  errorBox: {
    backgroundColor: "#f8d7da",
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  errorText: {
    color: "#721c24",
    textAlign: "center",
    fontSize: 13,
  },
  loadingBox: {
    alignItems: "center",
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 10,
    color: "#666",
    fontSize: 13,
  },
  kpiCard: {
    backgroundColor: "#1e3c72",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    marginBottom: 16,
    elevation: 3,
  },
  kpiTitle: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1,
    marginBottom: 4,
  },
  kpiValue: {
    color: "#ffffff",
    fontSize: 32,
    fontWeight: "bold",
  },
  filterContainer: {
    gap: 8,
    paddingBottom: 16,
  },
  filterChip: {
    backgroundColor: "#ffffff",
    borderColor: "#ddd",
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  filterChipActive: {
    backgroundColor: "#e65100",
    borderColor: "#e65100",
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#555",
  },
  filterChipTextActive: {
    color: "#ffffff",
  },
  widgetCard: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  widgetTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 14,
  },
  chartContainer: {
    gap: 10,
  },
  barRow: {
    gap: 4,
  },
  barLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  barLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#444",
  },
  barValue: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#666",
  },
  barTrack: {
    height: 8,
    backgroundColor: "#e9ecef",
    borderRadius: 4,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 4,
  },
});
