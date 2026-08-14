import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import {
    Dimensions,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

interface MenuItem {
  id: string;
  title: string;
  icon: string;
  route: string;
}

export default function HomeScreen() {
  const router = useRouter();

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync("token");
    await SecureStore.deleteItemAsync("refreshToken");
    router.replace("/");
  };

  const menuItems: MenuItem[] = [
    {
      id: "search",
      title: "Quick Search",
      icon: "🔍",
      route: "/voters",
    },
    {
      id: "advanced-search",
      title: "Master Search",
      icon: "🎯",
      route: "/advanced-search",
    },
    {
      id: "booth-marking",
      title: "Booth Marking",
      icon: "🗳️",
      route: "/booth-marking",
    },
    {
      id: "live-turnout",
      title: "Turnout Tracker",
      icon: "📈",
      route: "/live-turnout",
    },
    {
      id: "lists",
      title: "Voter Lists",
      icon: "📋",
      route: "/voter-lists",
    },
    {
      id: "admin",
      title: "Admin",
      icon: "🛡️",
      route: "/admin-management",
    },
    {
      id: "survey",
      title: "Field Surveys",
      icon: "📝",
      route: "/field-surveys",
    },
    {
      id: "data",
      title: "Dashboard",
      icon: "📊",
      route: "/data-dashboard",
    },
    {
      id: "settings",
      title: "App Settings",
      icon: "⚙️",
      route: "/settings",
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Banner */}
      <View style={styles.header}>
        <View style={styles.headerTitleBox}>
          <Text style={styles.logoBadge}>AC-01</Text>
          <Text style={styles.headerTitle}>GOA Constituency</Text>
          <Text style={styles.headerSubtitle}>Voter Management Portal</Text>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Grid Menu Content */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.gridContainer}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.card}
              activeOpacity={0.7}
              onPress={() => router.push(item.route as any)}
            >
              <View style={styles.iconCircle}>
                <Text style={styles.menuEmoji}>{item.icon}</Text>
              </View>
              <Text style={styles.cardTitle}>{item.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Footer Branding */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Pulse of Masses Electoral Intelligence
        </Text>
      </View>
    </SafeAreaView>
  );
}

const { width } = Dimensions.get("window");
const cardWidth = (width - 48) / 2; // Calculates 2-column mobile layout

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f6f9",
  },
  header: {
    backgroundColor: "#ff7e5f",
    paddingHorizontal: 16,
    paddingVertical: 18,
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
  headerTitleBox: {
    flex: 1,
  },
  logoBadge: {
    backgroundColor: "#ffffff",
    color: "#e65100",
    fontSize: 10,
    fontWeight: "bold",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginBottom: 4,
  },
  headerTitle: {
    color: "#ffffff",
    fontSize: 17,
    fontWeight: "bold",
  },
  headerSubtitle: {
    color: "rgba(255, 255, 255, 0.85)",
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
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "bold",
  },
  scrollContent: {
    padding: 16,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    justifyContent: "space-between",
  },
  card: {
    width: cardWidth,
    backgroundColor: "#ffffff",
    borderRadius: 18,
    paddingVertical: 20,
    paddingHorizontal: 12,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#fff3e0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  menuEmoji: {
    fontSize: 26,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#333333",
    textAlign: "center",
  },
  footer: {
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#eeeeee",
  },
  footerText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#0d6efd",
  },
});
