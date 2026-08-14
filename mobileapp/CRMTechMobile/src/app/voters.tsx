import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { removeStorageItem } from "../services/storage";
import { masterSearchVoters } from "../services/voterService";

interface Voter {
  id: number;
  epicNo: string;
  fullName: string;
  fatherOrHusbandName?: string;
  houseNo?: string;
  age: number;
  gender: string;
  status?: string;
}

export default function VoterDashboardScreen() {
  const router = useRouter();

  const [voters, setVoters] = useState<Voter[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogout = async () => {
    await removeStorageItem("token");
    await removeStorageItem("refreshToken");
    router.replace("/");
  };

  const fetchVoters = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const res = await masterSearchVoters({
        pageNumber: currentPage,
        pageSize,
        searchTerm: searchTerm.trim() || undefined,
      });

      setVoters(res.data?.items || []);
      setTotalCount(res.data?.totalCount || 0);
      setTotalPages(res.data?.totalPages || 1);
    } catch (err: any) {
      setError("Failed to load voter records.");
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, searchTerm]);

  useEffect(() => {
    fetchVoters();
  }, [fetchVoters]);

  const renderVoterCard = ({ item }: { item: Voter }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.epicBadge}>
          <Text style={styles.epicBadgeText}>{item.epicNo}</Text>
        </View>
        {item.status ? (
          <View
            style={[
              styles.statusBadge,
              item.status === "Active" ? styles.bgSuccess : styles.bgDanger,
            ]}
          >
            <Text style={styles.statusBadgeText}>{item.status}</Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.voterName}>{item.fullName}</Text>

      <View style={styles.detailsRow}>
        <Text style={styles.detailText}>Age: {item.age} Yrs</Text>
        <Text style={styles.detailText}>Gender: {item.gender}</Text>
        <Text style={styles.detailText}>House: {item.houseNo || "N/A"}</Text>
      </View>

      {item.fatherOrHusbandName ? (
        <Text style={styles.fatherText}>
          Father/Husband: {item.fatherOrHusbandName}
        </Text>
      ) : null}
    </View>
  );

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
            <Text style={styles.headerTitle}>Voter Dashboard</Text>
            <Text style={styles.headerSubtitle}>GOA Assembly Constituency</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bodyContent}>
        {/* Search Bar */}
        <View style={styles.searchBarContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search voters by name or EPIC..."
            placeholderTextColor="#888"
            value={searchTerm}
            onChangeText={(text) => {
              setSearchTerm(text);
              setCurrentPage(1);
            }}
          />
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Voter List */}
        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#ff7e5f" />
          </View>
        ) : (
          <FlatList
            data={voters}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderVoterCard}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No voter records found.</Text>
            }
          />
        )}

        {/* Pagination */}
        <View style={styles.paginationContainer}>
          <TouchableOpacity
            disabled={currentPage <= 1}
            style={[styles.pageBtn, currentPage <= 1 && styles.btnDisabled]}
            onPress={() => setCurrentPage((p) => p - 1)}
          >
            <Text style={styles.pageBtnText}>Previous</Text>
          </TouchableOpacity>
          <Text style={styles.pageText}>
            Page {currentPage} of {totalPages} ({totalCount} Total)
          </Text>
          <TouchableOpacity
            disabled={currentPage >= totalPages}
            style={[
              styles.pageBtn,
              currentPage >= totalPages && styles.btnDisabled,
            ]}
            onPress={() => setCurrentPage((p) => p + 1)}
          >
            <Text style={styles.pageBtnText}>Next</Text>
          </TouchableOpacity>
        </View>
      </View>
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
  bodyContent: {
    flex: 1,
    padding: 16,
  },
  searchBarContainer: {
    marginBottom: 12,
  },
  searchInput: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
  },
  errorBox: {
    backgroundColor: "#f8d7da",
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
  },
  errorText: {
    color: "#721c24",
    fontSize: 12,
    textAlign: "center",
  },
  loadingBox: {
    flex: 1,
    justifyContent: "center",
  },
  listContainer: {
    gap: 12,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  epicBadge: {
    backgroundColor: "#333",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  epicBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "bold",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  bgSuccess: { backgroundColor: "#2e7d32" },
  bgDanger: { backgroundColor: "#d32f2f" },
  statusBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  voterName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 6,
  },
  detailsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 4,
  },
  detailText: {
    fontSize: 12,
    color: "#666",
  },
  fatherText: {
    fontSize: 12,
    color: "#555",
    marginTop: 2,
  },
  emptyText: {
    textAlign: "center",
    color: "#888",
    marginTop: 20,
    fontSize: 13,
  },
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
  },
  pageBtn: {
    backgroundColor: "#ff7e5f",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  btnDisabled: {
    opacity: 0.5,
  },
  pageBtnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 12,
  },
  pageText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#555",
  },
});
