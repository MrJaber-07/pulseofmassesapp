import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useState } from "react";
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
import { masterSearchVoters } from "../services/voterService";

interface VoterItem {
  id: number;
  epicNo: string;
  fullName: string;
  age: number;
  houseNo?: string;
}

interface SearchResults {
  items: VoterItem[];
  totalCount: number;
}

export default function AdvancedSearchScreen() {
  const router = useRouter();

  const [searchForm, setSearchForm] = useState({
    surname: "",
    name: "",
    fatherOrHusbandName: "",
    fromAge: "",
    toAge: "",
    mobileNo: "",
    partNo: "",
    voterId: "",
    houseNo: "",
    pageNumber: 1,
    pageSize: 10,
  });

  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync("token");
    await SecureStore.deleteItemAsync("refreshToken");
    router.replace("/");
  };

  const handleInputChange = (field: string, value: string) => {
    setSearchForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSearch = async () => {
    setLoading(true);
    setError("");

    try {
      const params = {
        searchTerm: [
          searchForm.name,
          searchForm.surname,
          searchForm.fatherOrHusbandName,
          searchForm.voterId,
          searchForm.houseNo,
        ]
          .filter(Boolean)
          .join(" "),
        minAge: searchForm.fromAge || null,
        maxAge: searchForm.toAge || null,
        boothId: searchForm.partNo || null,
        pageNumber: searchForm.pageNumber,
        pageSize: searchForm.pageSize,
      };

      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([_, v]) => v !== null && v !== ""),
      );

      const res = await masterSearchVoters(cleanParams);
      setResults(res.data);
    } catch (err) {
      setError("Failed to perform search. Please check your connection.");
    } finally {
      setLoading(false);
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
            <Text style={styles.headerTitle}>Advanced Search</Text>
            <Text style={styles.headerSubtitle}>GOA Assembly Constituency</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Error Alert */}
        {error ? (
          <View style={styles.alertDanger}>
            <Text style={styles.alertDangerText}>{error}</Text>
          </View>
        ) : null}

        {/* Filter Input Card */}
        <View style={styles.card}>
          <Text style={styles.cardHeaderTitle}>Master Search Filters</Text>

          <TextInput
            style={styles.input}
            placeholder="Surname (उपनाम)"
            placeholderTextColor="#888"
            value={searchForm.surname}
            onChangeText={(val) => handleInputChange("surname", val)}
          />

          <TextInput
            style={styles.input}
            placeholder="Name (नाम)"
            placeholderTextColor="#888"
            value={searchForm.name}
            onChangeText={(val) => handleInputChange("name", val)}
          />

          <TextInput
            style={styles.input}
            placeholder="Husband/Father Name (पति/पिता)"
            placeholderTextColor="#888"
            value={searchForm.fatherOrHusbandName}
            onChangeText={(val) =>
              handleInputChange("fatherOrHusbandName", val)
            }
          />

          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="From Age"
              placeholderTextColor="#888"
              keyboardType="numeric"
              value={searchForm.fromAge}
              onChangeText={(val) => handleInputChange("fromAge", val)}
            />
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="To Age"
              placeholderTextColor="#888"
              keyboardType="numeric"
              value={searchForm.toAge}
              onChangeText={(val) => handleInputChange("toAge", val)}
            />
          </View>

          <TextInput
            style={styles.input}
            placeholder="Mobile No."
            placeholderTextColor="#888"
            keyboardType="phone-pad"
            value={searchForm.mobileNo}
            onChangeText={(val) => handleInputChange("mobileNo", val)}
          />

          <TextInput
            style={styles.input}
            placeholder="Part No. / Booth No. (भाग संख्या)"
            placeholderTextColor="#888"
            value={searchForm.partNo}
            onChangeText={(val) => handleInputChange("partNo", val)}
          />

          <TextInput
            style={styles.input}
            placeholder="Voter ID / EPIC No. (मतदान कार्ड)"
            placeholderTextColor="#888"
            autoCapitalize="characters"
            value={searchForm.voterId}
            onChangeText={(val) => handleInputChange("voterId", val)}
          />

          <TextInput
            style={styles.input}
            placeholder="House No. (घर क्र)"
            placeholderTextColor="#888"
            value={searchForm.houseNo}
            onChangeText={(val) => handleInputChange("houseNo", val)}
          />

          <TouchableOpacity
            style={[styles.searchBtn, loading && styles.btnDisabled]}
            onPress={handleSearch}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.searchBtnText}>Search Records</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Search Results Display */}
        {results ? (
          <View style={styles.card}>
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsTitle}>Search Results</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>
                  {results.totalCount} Found
                </Text>
              </View>
            </View>

            {results.items.length === 0 ? (
              <Text style={styles.emptyText}>No matching voters found.</Text>
            ) : (
              results.items.map((v) => (
                <View key={v.id} style={styles.resultRow}>
                  <View style={styles.resultMain}>
                    <Text style={styles.voterName}>{v.fullName}</Text>
                    <Text style={styles.voterSub}>
                      Age: {v.age} | House: {v.houseNo || "-"}
                    </Text>
                  </View>
                  <View style={styles.epicBadge}>
                    <Text style={styles.epicBadgeText}>{v.epicNo}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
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
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  alertDanger: {
    backgroundColor: "#f8d7da",
    padding: 12,
    borderRadius: 12,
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
  cardHeaderTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 14,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ced4da",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  halfInput: {
    flex: 1,
  },
  searchBtn: {
    backgroundColor: "#ff7e5f",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 4,
  },
  btnDisabled: {
    opacity: 0.7,
  },
  searchBtnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
  },
  resultsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  resultsTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#222",
  },
  countBadge: {
    backgroundColor: "#0d6efd",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  countBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "bold",
  },
  emptyText: {
    textAlign: "center",
    color: "#888",
    paddingVertical: 12,
    fontSize: 13,
  },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  resultMain: {
    flex: 1,
    marginRight: 10,
  },
  voterName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#222",
  },
  voterSub: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  epicBadge: {
    backgroundColor: "#333",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  epicBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "bold",
  },
});
