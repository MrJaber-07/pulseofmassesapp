import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import api from "../services/api";

interface PartyShareData {
  partyId: number;
  partyName: string;
  code?: string;
  colorHex?: string;
  voteCount: number;
  sharePercentage: number;
}

interface Props {
  boothId?: number | string;
}

export default function PartyVoteShareWidget({ boothId }: Props) {
  const [data, setData] = useState<PartyShareData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPartyShare = async () => {
    setLoading(true);
    setError(null);

    try {
      const url = boothId
        ? `/Analytics/party-wise-share?boothId=${boothId}`
        : `/Analytics/party-wise-share`;

      const res = await api.get(url);
      setData(res.data || []);
    } catch (err) {
      console.error("Failed to load party vote distribution:", err);
      setError("Unable to load party vote share analytics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartyShare();
  }, [boothId]);

  if (loading) {
    return (
      <View style={styles.card}>
        <ActivityIndicator size="small" color="#ff7e5f" />
        <Text style={styles.loadingText}>
          Loading Party Vote Distribution...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.card}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      {/* Widget Title Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🚩 Party-Wise Vote Distribution</Text>
        {boothId ? (
          <View style={styles.boothBadge}>
            <Text style={styles.boothBadgeText}>Booth #{boothId}</Text>
          </View>
        ) : null}
      </View>

      {data.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            📥 No voter preference data recorded yet.
          </Text>
        </View>
      ) : (
        <View style={styles.content}>
          {/* Party Breakdown List */}
          {data.map((party) => {
            const barColor = party.colorHex || "#1976d2";
            return (
              <View key={party.partyId} style={styles.partyRow}>
                {/* Name & Vote Stats */}
                <View style={styles.statsHeader}>
                  <View style={styles.partyLabelBox}>
                    <View
                      style={[styles.colorDot, { backgroundColor: barColor }]}
                    />
                    <Text style={styles.partyName}>{party.partyName}</Text>
                  </View>
                  <Text style={styles.voteStats}>
                    {party.voteCount} Votes ({party.sharePercentage}%)
                  </Text>
                </View>

                {/* Progress Bar Container */}
                <View style={styles.progressBackground}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.min(party.sharePercentage, 100)}%`,
                        backgroundColor: barColor,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 18,
    marginVertical: 8,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#222222",
  },
  boothBadge: {
    backgroundColor: "#6c757d",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  boothBadgeText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "bold",
  },
  loadingText: {
    textAlign: "center",
    color: "#666",
    fontSize: 12,
    marginTop: 8,
  },
  errorText: {
    color: "#d32f2f",
    textAlign: "center",
    fontSize: 13,
  },
  emptyContainer: {
    paddingVertical: 20,
    alignItems: "center",
  },
  emptyText: {
    color: "#888",
    fontSize: 13,
  },
  content: {
    gap: 14,
  },
  partyRow: {
    marginBottom: 4,
  },
  statsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  partyLabelBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  partyName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333333",
  },
  voteStats: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#555555",
  },
  progressBackground: {
    height: 10,
    backgroundColor: "#e9ecef",
    borderRadius: 5,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 5,
  },
});
