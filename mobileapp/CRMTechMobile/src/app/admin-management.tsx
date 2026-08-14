import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import {
    createBooth,
    createCaste,
    createVillage,
    createVoter,
    deleteBooth,
    deleteCaste,
    deleteVillage,
    deleteVoter,
    getBoothsByVillage,
    getCastes,
    getVillages,
    masterSearchVoters,
    updateBooth,
    updateCaste,
    updateVillage,
    updateVoter,
} from "../services/voterService";

// Helper to safely extract error message string from ASP.NET error object
const parseApiError = (err: any, fallbackMsg = "An error occurred.") => {
  const data = err?.response?.data;
  if (typeof data === "string") return data;
  if (data?.UserMessage) return data.UserMessage;
  if (data?.ValidationMessage) return data.ValidationMessage;
  if (data?.SupportMessages) return data.SupportMessages;
  if (data?.message) return data.message;
  if (data?.title) return data.title;
  return fallbackMsg;
};

export default function AdminManagementScreen() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<
    "voters" | "villages" | "booths" | "castes"
  >("voters");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Smart Search & Filter State
  const [searchTerm, setSearchTerm] = useState("");

  // Table Data State
  const [villages, setVillages] = useState<any[]>([]);
  const [booths, setBooths] = useState<any[]>([]);
  const [castes, setCastes] = useState<any[]>([]);
  const [voterData, setVoterData] = useState({
    items: [],
    totalCount: 0,
    totalPages: 1,
  });
  const [modalBooths, setModalBooths] = useState<any[]>([]);

  // Pagination & Filter State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [selectedVillageId, setSelectedVillageId] = useState<string | number>(
    "",
  );

  // Modal & Form State
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: "",
    boothNumber: "",
    villageId: "" as string | number,
    boothId: "" as string | number,
    subCasteId: "" as string | number,
    epicNo: "",
    srNo: "",
    fullName: "",
    fatherOrHusbandName: "",
    surname: "",
    houseNo: "",
    age: "",
    gender: "Male",
    status: "Active",
    reason: "N/A",
  });

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync("token");
    await SecureStore.deleteItemAsync("refreshToken");
    router.replace("/");
  };

  // Load Data via API based on Active Tab & Smart Search
  const loadTabData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      if (activeTab === "villages") {
        const res = await getVillages();
        setVillages(res.data || []);
      } else if (activeTab === "booths") {
        const vRes = await getVillages();
        const villageList = vRes.data || [];
        setVillages(villageList);
        const targetVillageId = selectedVillageId || villageList[0]?.id || "";
        if (targetVillageId) {
          setSelectedVillageId(targetVillageId);
          const bRes = await getBoothsByVillage(targetVillageId);
          setBooths(bRes.data || []);
        } else {
          setBooths([]);
        }
      } else if (activeTab === "castes") {
        const res = await getCastes();
        setCastes(res.data || []);
      } else if (activeTab === "voters") {
        const res = await masterSearchVoters({
          pageNumber: currentPage,
          pageSize: itemsPerPage,
          searchTerm: searchTerm.trim() || undefined,
        });
        setVoterData(res.data || { items: [], totalCount: 0, totalPages: 1 });
        const [vRes, cRes] = await Promise.all([getVillages(), getCastes()]);
        setVillages(vRes.data || []);
        setCastes(cRes.data || []);
      }
    } catch (err) {
      setError(parseApiError(err, "Failed to load server records."));
    } finally {
      setLoading(false);
    }
  }, [activeTab, currentPage, itemsPerPage, selectedVillageId, searchTerm]);

  useEffect(() => {
    loadTabData();
  }, [loadTabData]);

  // Dynamically load booths whenever Village changes in Modal
  useEffect(() => {
    if (showModal && activeTab === "voters" && formData.villageId) {
      getBoothsByVillage(formData.villageId)
        .then((res) => {
          const list = res.data || [];
          setModalBooths(list);
          if (
            list.length > 0 &&
            !list.some((b: any) => String(b.id) === String(formData.boothId))
          ) {
            setFormData((prev) => ({ ...prev, boothId: list[0].id }));
          }
        })
        .catch(() => setModalBooths([]));
    }
  }, [showModal, activeTab, formData.villageId]);

  const handleTabSelect = (
    tab: "voters" | "villages" | "booths" | "castes",
  ) => {
    setActiveTab(tab);
    setCurrentPage(1);
    setSearchTerm("");
    setError("");
    setSuccess("");
  };

  const handleOpenModal = (item: any = null) => {
    setEditingItem(item);
    const defaultVillage = villages[0]?.id || "";

    if (item) {
      setFormData({
        name: item.name || "",
        boothNumber: item.boothNumber ? String(item.boothNumber) : "",
        villageId: item.villageId || defaultVillage,
        boothId: item.boothId || 1,
        subCasteId: item.subCasteId || 1,
        epicNo: item.epicNo || "",
        srNo: item.srNo ? String(item.srNo) : "1",
        fullName: item.fullName || "",
        fatherOrHusbandName: item.fatherOrHusbandName || "",
        surname: item.surname || "",
        houseNo: item.houseNo || "",
        age: item.age ? String(item.age) : "",
        gender: item.gender || "Male",
        status: item.status || "Active",
        reason: item.reason || "N/A",
      });
    } else {
      setFormData({
        name: "",
        boothNumber: "",
        villageId: selectedVillageId || defaultVillage,
        boothId: 1,
        subCasteId: 1,
        epicNo: "",
        srNo: String((voterData.totalCount || 0) + 1),
        fullName: "",
        fatherOrHusbandName: "",
        surname: "",
        houseNo: "",
        age: "",
        gender: "Male",
        status: "Active",
        reason: "N/A",
      });
    }
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (activeTab === "villages") {
        if (editingItem) {
          await updateVillage(editingItem.id, {
            id: editingItem.id,
            name: formData.name,
          });
        } else {
          await createVillage({ name: formData.name });
        }
      } else if (activeTab === "booths") {
        const payload = {
          boothNumber: parseInt(formData.boothNumber, 10),
          villageId: formData.villageId,
        };
        if (editingItem) {
          await updateBooth(editingItem.id, { id: editingItem.id, ...payload });
        } else {
          await createBooth(payload);
        }
      } else if (activeTab === "castes") {
        if (editingItem) {
          await updateCaste(editingItem.id, {
            id: editingItem.id,
            name: formData.name,
          });
        } else {
          await createCaste({ name: formData.name });
        }
      } else if (activeTab === "voters") {
        const payload = {
          epicNo: formData.epicNo,
          srNo: parseInt(formData.srNo, 10) || 1,
          fullName: formData.fullName,
          fatherOrHusbandName: formData.fatherOrHusbandName || "",
          surname: formData.surname || "",
          houseNo: formData.houseNo || "",
          age: parseInt(formData.age, 10) || 0,
          gender: formData.gender,
          status: formData.status,
          reason: formData.reason || "N/A",
          boothId: parseInt(String(formData.boothId), 10) || 1,
          subCasteId: formData.subCasteId
            ? parseInt(String(formData.subCasteId), 10)
            : 1,
        };

        if (editingItem) {
          await updateVoter(editingItem.id, { id: editingItem.id, ...payload });
        } else {
          await createVoter(payload);
        }
      }

      setShowModal(false);
      setSuccess(`Record successfully ${editingItem ? "updated" : "created"}!`);
      loadTabData();
    } catch (err) {
      setError(parseApiError(err, "Failed to save record."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: number) => {
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to delete this item?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setLoading(true);
            setError("");
            setSuccess("");

            try {
              if (activeTab === "villages") await deleteVillage(id);
              if (activeTab === "booths") await deleteBooth(id);
              if (activeTab === "castes") await deleteCaste(id);
              if (activeTab === "voters") await deleteVoter(id);

              setSuccess("Record deleted successfully!");
              loadTabData();
            } catch (err) {
              setError(parseApiError(err, "Failed to delete record."));
              setLoading(false);
            }
          },
        },
      ],
    );
  };

  const getActiveList = () => {
    let list = [];
    if (activeTab === "villages") list = villages;
    else if (activeTab === "booths") list = booths;
    else if (activeTab === "castes") list = castes;
    else return voterData.items;

    if (!searchTerm.trim()) return list;
    const term = searchTerm.toLowerCase();
    return list.filter(
      (item) =>
        (item.name && item.name.toLowerCase().includes(term)) ||
        (item.boothNumber && String(item.boothNumber).includes(term)),
    );
  };

  const activeList = getActiveList();
  const totalPages =
    activeTab === "voters"
      ? voterData.totalPages || 1
      : Math.ceil(activeList.length / itemsPerPage) || 1;

  const displayedItems =
    activeTab === "voters"
      ? voterData.items
      : activeList.slice(
          (currentPage - 1) * itemsPerPage,
          currentPage * itemsPerPage,
        );

  const renderItemCard = ({ item }: { item: any }) => (
    <View style={styles.recordCard}>
      <View style={styles.cardMainInfo}>
        <View style={styles.badgeRow}>
          <Text style={styles.srBadge}>#{item.srNo || item.id}</Text>
          {item.epicNo ? (
            <Text style={styles.epicBadge}>{item.epicNo}</Text>
          ) : null}
          {item.status ? (
            <Text
              style={[
                styles.statusBadge,
                item.status === "Active" ? styles.bgSuccess : styles.bgDanger,
              ]}
            >
              {item.status}
            </Text>
          ) : null}
        </View>

        <Text style={styles.recordTitle}>
          {item.fullName ||
            item.name ||
            (item.boothNumber ? `Booth #${item.boothNumber}` : "Record")}
        </Text>

        {activeTab === "voters" ? (
          <Text style={styles.recordSub}>
            Age: {item.age} | {item.gender} | Father/Husband:{" "}
            {item.fatherOrHusbandName || "-"}
          </Text>
        ) : null}
      </View>

      <View style={styles.actionColumn}>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => handleOpenModal(item)}
        >
          <Text style={styles.editBtnText}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => handleDelete(item.id)}
        >
          <Text style={styles.deleteBtnText}>🗑️</Text>
        </TouchableOpacity>
      </View>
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
            <Text style={styles.headerTitle}>Admin Management</Text>
            <Text style={styles.headerSubtitle}>GOA Assembly Constituency</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs Row */}
      <View style={styles.tabBarContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabScroll}
        >
          {(["voters", "villages", "booths", "castes"] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tabChip,
                activeTab === tab && styles.tabChipActive,
              ]}
              onPress={() => handleTabSelect(tab)}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab && styles.tabTextActive,
                ]}
              >
                {tab.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.bodyContent}>
        {/* Alerts */}
        {error ? (
          <View style={[styles.alertBox, styles.alertDanger]}>
            <Text style={styles.alertDangerText}>{error}</Text>
          </View>
        ) : null}

        {success ? (
          <View style={[styles.alertBox, styles.alertSuccess]}>
            <Text style={styles.alertSuccessText}>{success}</Text>
          </View>
        ) : null}

        {/* Toolbar Bar */}
        <View style={styles.toolbar}>
          <TextInput
            style={styles.searchInput}
            placeholder={`Search ${activeTab}...`}
            placeholderTextColor="#888"
            value={searchTerm}
            onChangeText={(text) => {
              setSearchTerm(text);
              setCurrentPage(1);
            }}
          />

          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => handleOpenModal()}
          >
            <Text style={styles.addBtnText}>+ Add</Text>
          </TouchableOpacity>
        </View>

        {/* List Content */}
        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#ff7e5f" />
          </View>
        ) : (
          <FlatList
            data={displayedItems}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItemCard}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                No records found matching current view.
              </Text>
            }
          />
        )}

        {/* Pagination Controls */}
        <View style={styles.paginationContainer}>
          <TouchableOpacity
            disabled={currentPage <= 1}
            style={[styles.pageBtn, currentPage <= 1 && styles.btnDisabled]}
            onPress={() => setCurrentPage((p) => p - 1)}
          >
            <Text style={styles.pageBtnText}>Previous</Text>
          </TouchableOpacity>
          <Text style={styles.pageText}>
            Page {currentPage} of {totalPages}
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

      {/* Create / Edit Modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView>
              <Text style={styles.modalTitle}>
                {editingItem ? "Edit" : "Create"}{" "}
                {activeTab.slice(0, -1).toUpperCase()} Record
              </Text>

              {(activeTab === "villages" || activeTab === "castes") && (
                <>
                  <Text style={styles.label}>Name</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.name}
                    onChangeText={(val) =>
                      setFormData((p) => ({ ...p, name: val }))
                    }
                  />
                </>
              )}

              {activeTab === "booths" && (
                <>
                  <Text style={styles.label}>Booth Number</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    value={formData.boothNumber}
                    onChangeText={(val) =>
                      setFormData((p) => ({ ...p, boothNumber: val }))
                    }
                  />
                </>
              )}

              {activeTab === "voters" && (
                <>
                  <Text style={styles.label}>EPIC Number</Text>
                  <TextInput
                    style={styles.input}
                    autoCapitalize="characters"
                    value={formData.epicNo}
                    onChangeText={(val) =>
                      setFormData((p) => ({ ...p, epicNo: val }))
                    }
                  />

                  <Text style={styles.label}>Full Name</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.fullName}
                    onChangeText={(val) =>
                      setFormData((p) => ({ ...p, fullName: val }))
                    }
                  />

                  <Text style={styles.label}>Father / Husband Name</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.fatherOrHusbandName}
                    onChangeText={(val) =>
                      setFormData((p) => ({ ...p, fatherOrHusbandName: val }))
                    }
                  />

                  <Text style={styles.label}>Age</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    value={formData.age}
                    onChangeText={(val) =>
                      setFormData((p) => ({ ...p, age: val }))
                    }
                  />

                  <Text style={styles.label}>House No</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.houseNo}
                    onChangeText={(val) =>
                      setFormData((p) => ({ ...p, houseNo: val }))
                    }
                  />
                </>
              )}

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setShowModal(false)}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.saveBtn, saving && styles.btnDisabled]}
                  onPress={handleSave}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={styles.saveBtnText}>
                      {editingItem ? "Update" : "Create"}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  tabBarContainer: {
    backgroundColor: "#ffffff",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  tabScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tabChip: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#f0f0f0",
  },
  tabChipActive: {
    backgroundColor: "#e65100",
  },
  tabText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#666",
  },
  tabTextActive: {
    color: "#fff",
  },
  bodyContent: {
    flex: 1,
    padding: 16,
  },
  alertBox: {
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
  },
  alertSuccess: {
    backgroundColor: "#d4edda",
  },
  alertSuccessText: {
    color: "#155724",
    fontSize: 12,
    textAlign: "center",
  },
  alertDanger: {
    backgroundColor: "#f8d7da",
  },
  alertDangerText: {
    color: "#721c24",
    fontSize: 12,
    textAlign: "center",
  },
  toolbar: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
  },
  addBtn: {
    backgroundColor: "#e65100",
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  addBtnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 13,
  },
  loadingBox: {
    flex: 1,
    justifyContent: "center",
  },
  listContainer: {
    gap: 10,
  },
  recordCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 2,
  },
  cardMainInfo: {
    flex: 1,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 4,
  },
  srBadge: {
    backgroundColor: "#6c757d",
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  epicBadge: {
    backgroundColor: "#333",
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusBadge: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  bgSuccess: { backgroundColor: "#2e7d32" },
  bgDanger: { backgroundColor: "#d32f2f" },
  recordTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#222",
  },
  recordSub: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  actionColumn: {
    flexDirection: "row",
    gap: 8,
    marginLeft: 8,
  },
  editBtn: {
    backgroundColor: "#f0f0f0",
    padding: 8,
    borderRadius: 8,
  },
  editBtnText: {
    fontSize: 14,
  },
  deleteBtn: {
    backgroundColor: "#f8d7da",
    padding: 8,
    borderRadius: 8,
  },
  deleteBtnText: {
    fontSize: 14,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    maxHeight: "80%",
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 14,
    color: "#222",
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666",
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
    fontSize: 14,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 10,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#eee",
  },
  cancelBtnText: {
    color: "#555",
    fontWeight: "600",
  },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#e65100",
  },
  saveBtnText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
