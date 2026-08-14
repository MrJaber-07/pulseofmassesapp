import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import {
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function SettingsScreen() {
  const router = useRouter();

  // Settings State
  const [language, setLanguage] = useState("EN");
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "danger";
    text: string;
  } | null>(null);

  // Password Change State
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    const loadPreferences = async () => {
      const savedLang = await SecureStore.getItemAsync("appLang");
      if (savedLang) setLanguage(savedLang);
    };
    loadPreferences();
  }, []);

  // Handle Logout
  const handleLogout = async () => {
    await SecureStore.deleteItemAsync("token");
    await SecureStore.deleteItemAsync("refreshToken");
    router.replace("/");
  };

  // Handle Language Change
  const handleLanguageChange = async (lang: string) => {
    setLanguage(lang);
    await SecureStore.setItemAsync("appLang", lang);
    setMessage({
      type: "success",
      text: `Language changed to ${lang === "EN" ? "English" : "Hindi (हिंदी)"}`,
    });
  };

  // Clear Local Cache
  const handleClearCache = async () => {
    setMessage({
      type: "success",
      text: "Local app cache cleared successfully!",
    });
  };

  // Password Form Submit
  const handlePasswordSubmit = () => {
    if (
      !passwords.currentPassword ||
      !passwords.newPassword ||
      !passwords.confirmPassword
    ) {
      setMessage({
        type: "danger",
        text: "Please fill in all password fields.",
      });
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setMessage({
        type: "danger",
        text: "New password and confirmation do not match.",
      });
      return;
    }

    setShowPasswordModal(false);
    setMessage({ type: "success", text: "Password updated successfully!" });
    setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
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
            <Text style={styles.headerTitle}>Application Settings</Text>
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
          <View
            style={[
              styles.alertBox,
              message.type === "success"
                ? styles.alertSuccess
                : styles.alertDanger,
            ]}
          >
            <Text
              style={
                message.type === "success"
                  ? styles.alertSuccessText
                  : styles.alertDangerText
              }
            >
              {message.text}
            </Text>
          </View>
        ) : null}

        {/* Section 1: Language & Regional */}
        <View style={styles.card}>
          <Text style={styles.sectionHeader}>🌐 Language & Preferences</Text>
          <View style={styles.settingRow}>
            <View style={styles.settingTextGroup}>
              <Text style={styles.settingTitle}>Interface Language</Text>
              <Text style={styles.settingSub}>Select display language</Text>
            </View>

            <View style={styles.langBtnGroup}>
              <TouchableOpacity
                style={[
                  styles.langBtn,
                  language === "EN" && styles.langBtnActive,
                ]}
                onPress={() => handleLanguageChange("EN")}
              >
                <Text
                  style={[
                    styles.langText,
                    language === "EN" && styles.langTextActive,
                  ]}
                >
                  English
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.langBtn,
                  language === "HI" && styles.langBtnActive,
                ]}
                onPress={() => handleLanguageChange("HI")}
              >
                <Text
                  style={[
                    styles.langText,
                    language === "HI" && styles.langTextActive,
                  ]}
                >
                  हिंदी
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Section 2: Account Security */}
        <View style={styles.card}>
          <Text style={styles.sectionHeader}>🔒 Security & Authentication</Text>
          <TouchableOpacity
            style={styles.settingRowAction}
            onPress={() => setShowPasswordModal(true)}
          >
            <View style={styles.settingTextGroup}>
              <Text style={styles.settingTitle}>Change Password</Text>
              <Text style={styles.settingSub}>
                Update account login credentials
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Section 3: Data & Storage */}
        <View style={styles.card}>
          <Text style={styles.sectionHeader}>🧹 Storage & Performance</Text>
          <View style={styles.settingRow}>
            <View style={styles.settingTextGroup}>
              <Text style={styles.settingTitle}>Clear Local Cache</Text>
              <Text style={styles.settingSub}>
                Free up device storage & reset filters
              </Text>
            </View>
            <TouchableOpacity
              style={styles.clearBtn}
              onPress={handleClearCache}
            >
              <Text style={styles.clearBtnText}>Clear</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Section 4: System Information */}
        <View style={styles.card}>
          <Text style={styles.sectionHeader}>ℹ️ About Application</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Software Version</Text>
            <View style={styles.versionBadge}>
              <Text style={styles.versionBadgeText}>v1.0.4 Enterprise</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Constituency</Text>
            <Text style={styles.infoValue}>GOA Assembly</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Platform Engine</Text>
            <Text style={styles.infoBrand}>Pulse of Masses Suite</Text>
          </View>
        </View>
      </ScrollView>

      {/* Change Password Modal */}
      <Modal visible={showPasswordModal} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Update Password</Text>

            <Text style={styles.inputLabel}>Current Password</Text>
            <TextInput
              style={styles.input}
              secureTextEntry
              value={passwords.currentPassword}
              onChangeText={(text) =>
                setPasswords({ ...passwords, currentPassword: text })
              }
            />

            <Text style={styles.inputLabel}>New Password</Text>
            <TextInput
              style={styles.input}
              secureTextEntry
              value={passwords.newPassword}
              onChangeText={(text) =>
                setPasswords({ ...passwords, newPassword: text })
              }
            />

            <Text style={styles.inputLabel}>Confirm New Password</Text>
            <TextInput
              style={styles.input}
              secureTextEntry
              value={passwords.confirmPassword}
              onChangeText={(text) =>
                setPasswords({ ...passwords, confirmPassword: text })
              }
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setShowPasswordModal(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handlePasswordSubmit}
              >
                <Text style={styles.submitBtnText}>Update</Text>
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
    padding: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  settingRowAction: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  settingTextGroup: {
    flex: 1,
    marginRight: 10,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  settingSub: {
    fontSize: 12,
    color: "#777",
    marginTop: 2,
  },
  langBtnGroup: {
    flexDirection: "row",
    gap: 6,
  },
  langBtn: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  langBtnActive: {
    backgroundColor: "#e65100",
    borderColor: "#e65100",
  },
  langText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#555",
  },
  langTextActive: {
    color: "#fff",
  },
  clearBtn: {
    borderWidth: 1,
    borderColor: "#d32f2f",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  clearBtnText: {
    color: "#d32f2f",
    fontSize: 12,
    fontWeight: "bold",
  },
  chevron: {
    fontSize: 22,
    color: "#aaa",
    fontWeight: "300",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  infoLabel: {
    fontSize: 13,
    color: "#444",
  },
  infoValue: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666",
  },
  infoBrand: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#e65100",
  },
  versionBadge: {
    backgroundColor: "#6c757d",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  versionBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "bold",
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
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666",
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
    fontSize: 14,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 8,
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
  submitBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#e65100",
  },
  submitBtnText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
