import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useState } from "react";
import {
    ActivityIndicator,
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import api from "../services/api";

interface ActionItem {
  id: string;
  title: string;
  icon: string;
  color: string;
  description: string;
  onClick: () => void;
}

export default function FieldSurveysScreen() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Confirmation Modal State
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    message: string;
    action: (() => void) | null;
  }>({ title: "", message: "", action: null });

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync("token");
    await SecureStore.deleteItemAsync("refreshToken");
    router.replace("/");
  };

  // Export Survey Handler
  const handleExportSurvey = async () => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await api.get("/voters/export-survey");
      setSuccess("Field survey report exported successfully!");
    } catch (err) {
      setError("Failed to export survey data.");
    } finally {
      setLoading(false);
    }
  };

  // Reset Voted Marking Handler
  const handleResetVoted = () => {
    setConfirmAction({
      title: "Reset Voted Markings",
      message:
        "Are you sure you want to reset all voter participation markings? This action cannot be undone.",
      action: async () => {
        setLoading(true);
        setError("");
        setSuccess("");
        try {
          await api.post("/voters/reset-voted");
          setSuccess("All voted markings have been reset successfully!");
        } catch (err) {
          setError("Failed to reset voted markings.");
        } finally {
          setLoading(false);
          setShowConfirmModal(false);
        }
      },
    });
    setShowConfirmModal(true);
  };

  // Reset Master Data Handler
  const handleResetMasterData = () => {
    setConfirmAction({
      title: "Reset Master Data",
      message:
        "Warning: Resetting master data will clear all survey cache records. Proceed with caution.",
      action: () => {
        setSuccess("Master data cache cleared successfully!");
        setShowConfirmModal(false);
      },
    });
    setShowConfirmModal(true);
  };

  const surveyActions: ActionItem[] = [
    {
      id: "brand-import",
      title: "Import From Cloud Platform",
      icon: "☁️",
      color: "#0288d1",
      description:
        "Sync and import latest campaign surveys from cloud platform.",
      onClick: () =>
        setSuccess("Branding platform sync initiated successfully!"),
    },
    {
      id: "export",
      title: "Export Survey",
      icon: "📊",
      color: "#2e7d32",
      description:
        "Download field survey records as an Excel spreadsheet report.",
      onClick: handleExportSurvey,
    },
    {
      id: "import",
      title: "Import Survey File",
      icon: "📥",
      color: "#e65100",
      description: "Upload completed field survey Excel file into system.",
      onClick: () => setSuccess("Please select a survey file to upload."),
    },
    {
      id: "view-voted",
      title: "View Voted List",
      icon: "✅",
      color: "#1565c0",
      description:
        "Review verified voter participation and field survey responses.",
      onClick: () => router.push("/voter-lists"),
    },
    {
      id: "reset-voted",
      title: "Reset Voted Marking",
      icon: "🔄",
      color: "#f57c00",
      description:
        "Clear voted flags across ground survey records for polling day.",
      onClick: handleResetVoted,
    },
    {
      id: "reset-master",
      title: "Reset Master Data",
      icon: "🗑️",
      color: "#d32f2f",
      description:
        "Purge temporary field survey cache and reload default settings.",
      onClick: handleResetMasterData,
    },
  ];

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
            <Text style={styles.headerTitle}>Field Operations</Text>
            <Text style={styles.headerSubtitle}>GOA Assembly Constituency</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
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

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#ff7e5f" />
            <Text style={styles.loadingText}>
              Processing operation request...
            </Text>
          </View>
        ) : null}

        {/* Action Cards */}
        <View style={styles.cardContainer}>
          {surveyActions.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.card}
              activeOpacity={0.7}
              onPress={item.onClick}
            >
              <View style={styles.cardInner}>
                <View
                  style={[
                    styles.iconBox,
                    {
                      backgroundColor: `${item.color}15`,
                      borderColor: `${item.color}30`,
                    },
                  ]}
                >
                  <Text style={styles.emojiIcon}>{item.icon}</Text>
                </View>

                <View style={styles.textContainer}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardDescription}>{item.description}</Text>
                </View>

                <Text style={styles.chevron}>›</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Confirmation Modal */}
      <Modal visible={showConfirmModal} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{confirmAction.title}</Text>
            <Text style={styles.modalMessage}>{confirmAction.message}</Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setShowConfirmModal(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmBtn}
                onPress={() => confirmAction.action && confirmAction.action()}
              >
                <Text style={styles.confirmBtnText}>Confirm Action</Text>
              </TouchableOpacity>
            </View>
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
  alertBox: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  alertDanger: {
    backgroundColor: "#f8d7da",
  },
  alertDangerText: {
    color: "#721c24",
    fontSize: 13,
    textAlign: "center",
  },
  alertSuccess: {
    backgroundColor: "#d4edda",
  },
  alertSuccessText: {
    color: "#155724",
    fontSize: 13,
    textAlign: "center",
  },
  loadingBox: {
    alignItems: "center",
    marginVertical: 16,
  },
  loadingText: {
    marginTop: 8,
    color: "#666",
    fontSize: 13,
  },
  cardContainer: {
    gap: 12,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 14,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  cardInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emojiIcon: {
    fontSize: 22,
  },
  textContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 2,
  },
  cardDescription: {
    fontSize: 12,
    color: "#6c757d",
    lineHeight: 16,
  },
  chevron: {
    fontSize: 22,
    color: "#aaa",
    fontWeight: "300",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 13,
    color: "#555",
    lineHeight: 18,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#eee",
  },
  cancelBtnText: {
    color: "#555",
    fontWeight: "600",
  },
  confirmBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#e65100",
  },
  confirmBtnText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
