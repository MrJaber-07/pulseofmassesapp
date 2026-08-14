import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import api from "../services/api";

interface Party {
  id: number;
  name: string;
  code: string;
}

interface Voter {
  id: number;
  epicNo: string;
  fullName: string;
  fatherOrHusbandName?: string;
  houseNo?: string;
  boothNumber: number | string;
  age: number;
  gender: string;
  isVoted: boolean;
  preferredPartyId?: number | null;
}

export default function BoothInChargeScreen() {
  const router = useRouter();

  const [epicNo, setEpicNo] = useState("");
  const [voter, setVoter] = useState<Voter | null>(null);
  const [parties, setParties] = useState<Party[]>([]);
  const [selectedPartyId, setSelectedPartyId] = useState<number | null>(null);

  // UX & Loading States
  const [loading, setLoading] = useState(false);
  const [marking, setMarking] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync("token");
    await SecureStore.deleteItemAsync("refreshToken");
    router.replace("/");
  };

  // 1. Fetch Political Parties on Mount
  useEffect(() => {
    const fetchParties = async () => {
      try {
        const res = await api.get("/Analytics/parties");
        setParties(res.data || []);
      } catch (err) {
        console.error("Failed to load political parties:", err);
      }
    };
    fetchParties();
  }, []);

  // 2. Search Voter by EPIC Number
  const handleFindVoter = async () => {
    if (!epicNo.trim()) return;

    setError("");
    setMessage("");
    setSelectedPartyId(null);
    setLoading(true);

    try {
      const res = await api.get(`/Voters/search-epic?epicNo=${epicNo.trim()}`);
      setVoter(res.data);

      if (res.data?.preferredPartyId) {
        setSelectedPartyId(res.data.preferredPartyId);
      }
    } catch (err: any) {
      setVoter(null);
      setError(
        typeof err?.response?.data === "string"
          ? err.response.data
          : "Voter not found with the provided EPIC number.",
      );
    } finally {
      setLoading(false);
    }
  };

  // 3. Mark Voter as Voted with Selected Party
  const handleMarkVoted = async () => {
    if (!voter) return;

    setMarking(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        preferredPartyId: selectedPartyId,
      };

      await api.post(`/Voters/${voter.id}/mark-voted`, payload);

      setMessage(`Voter ${voter.fullName} successfully marked as VOTED!`);

      setVoter({
        ...voter,
        isVoted: true,
        preferredPartyId: payload.preferredPartyId,
      });
    } catch (err: any) {
      setError(
        typeof err?.response?.data === "string"
          ? err.response.data
          : "Failed to mark voter as voted.",
      );
    } finally {
      setMarking(false);
    }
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
            <Text style={styles.headerTitle}>Booth In-Charge</Text>
            <Text style={styles.headerSubtitle}>GOA Assembly Constituency</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Alerts */}
        {message ? (
          <View style={[styles.alertBox, styles.alertSuccess]}>
            <Text style={styles.alertSuccessText}>{message}</Text>
          </View>
        ) : null}

        {error ? (
          <View style={[styles.alertBox, styles.alertDanger]}>
            <Text style={styles.alertDangerText}>{error}</Text>
          </View>
        ) : null}

        {/* EPIC Search Card */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Search Voter by EPIC Number</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="e.g. GOA9339603"
            placeholderTextColor="#888"
            value={epicNo}
            onChangeText={setEpicNo}
            autoCapitalize="characters"
          />

          <TouchableOpacity
            style={[styles.searchBtn, loading && styles.btnDisabled]}
            onPress={handleFindVoter}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.searchBtnText}>Find Voter</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Voter Details & Action Card */}
        {voter ? (
          <View style={styles.card}>
            <View style={styles.voterHeader}>
              <View style={styles.epicBadge}>
                <Text style={styles.epicBadgeText}>{voter.epicNo}</Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  voter.isVoted ? styles.bgSuccess : styles.bgWarning,
                ]}
              >
                <Text style={styles.statusBadgeText}>
                  {voter.isVoted ? "VOTED" : "NOT VOTED"}
                </Text>
              </View>
            </View>

            <Text style={styles.voterName}>{voter.fullName}</Text>

            <View style={styles.infoGrid}>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Father/Husband</Text>
                <Text style={styles.infoValue}>
                  {voter.fatherOrHusbandName || "N/A"}
                </Text>
              </View>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>House No</Text>
                <Text style={styles.infoValue}>{voter.houseNo || "N/A"}</Text>
              </View>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Booth No</Text>
                <Text style={styles.infoValue}>Booth #{voter.boothNumber}</Text>
              </View>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Age / Gender</Text>
                <Text style={styles.infoValue}>
                  {voter.age} Yrs / {voter.gender}
                </Text>
              </View>
            </View>

            {/* Selectable Party Options List */}
            <Text style={styles.partySelectTitle}>
              Voted / Preferred Party (Optional)
            </Text>

            <View style={styles.partyContainer}>
              {parties.map((p) => {
                const isSelected = selectedPartyId === p.id;
                return (
                  <TouchableOpacity
                    key={p.id}
                    disabled={voter.isVoted}
                    style={[
                      styles.partyOption,
                      isSelected && styles.partyOptionSelected,
                      voter.isVoted && styles.partyOptionDisabled,
                    ]}
                    onPress={() => setSelectedPartyId(isSelected ? null : p.id)}
                  >
                    <Text
                      style={[
                        styles.partyOptionText,
                        isSelected && styles.partyOptionTextSelected,
                      ]}
                    >
                      {p.name} ({p.code})
                    </Text>
                    {isSelected ? (
                      <Text style={styles.checkIcon}>✓</Text>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Action Button */}
            <TouchableOpacity
              style={[
                styles.submitBtn,
                voter.isVoted
                  ? styles.submitBtnDisabled
                  : styles.submitBtnActive,
                marking && styles.btnDisabled,
              ]}
              disabled={voter.isVoted || marking}
              onPress={handleMarkVoted}
            >
              {marking ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.submitBtnText}>
                  {voter.isVoted
                    ? "Voter Already Marked"
                    : "Confirm & Mark as VOTED"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        ) : null}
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
    gap: 16,
  },
  alertBox: {
    padding: 12,
    borderRadius: 12,
  },
  alertSuccess: {
    backgroundColor: "#d4edda",
  },
  alertSuccessText: {
    color: "#155724",
    fontSize: 13,
    textAlign: "center",
  },
  alertDanger: {
    backgroundColor: "#f8d7da",
  },
  alertDangerText: {
    color: "#721c24",
    fontSize: 13,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 18,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  cardLabel: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  searchInput: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 12,
  },
  searchBtn: {
    backgroundColor: "#e65100",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  searchBtnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
  },
  voterHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  epicBadge: {
    backgroundColor: "#333",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  epicBadgeText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bgSuccess: {
    backgroundColor: "#2e7d32",
  },
  bgWarning: {
    backgroundColor: "#f57c00",
  },
  statusBadgeText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 11,
  },
  voterName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 14,
  },
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 16,
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderRadius: 12,
  },
  infoCol: {
    width: "46%",
  },
  infoLabel: {
    fontSize: 11,
    color: "#777",
  },
  infoValue: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#333",
    marginTop: 2,
  },
  partySelectTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#6c757d",
    marginBottom: 8,
  },
  partyContainer: {
    gap: 8,
    marginBottom: 18,
  },
  partyOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  partyOptionSelected: {
    borderColor: "#198754",
    backgroundColor: "#e8f5e9",
  },
  partyOptionDisabled: {
    opacity: 0.6,
  },
  partyOptionText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#444",
  },
  partyOptionTextSelected: {
    color: "#198754",
    fontWeight: "bold",
  },
  checkIcon: {
    color: "#198754",
    fontWeight: "bold",
  },
  submitBtn: {
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  submitBtnActive: {
    backgroundColor: "#198754",
  },
  submitBtnDisabled: {
    backgroundColor: "#6c757d",
  },
  submitBtnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
  },
  btnDisabled: {
    opacity: 0.7,
  },
});
