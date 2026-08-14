import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import {
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

interface ListCategory {
  id: string;
  title: string;
  description: string;
  color: string;
  badge: string;
  icon: string;
}

export default function VoterListsScreen() {
  const router = useRouter();

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync("token");
    await SecureStore.deleteItemAsync("refreshToken");
    router.replace("/");
  };

  const listCategories: ListCategory[] = [
    {
      id: "alphabetical",
      title: "Alphabetical List (A-Z)",
      description: "View voters sorted alphabetically by name.",
      color: "#1565c0",
      badge: "A-Z",
      icon: "🔤",
    },
    {
      id: "village",
      title: "By Village",
      description: "Filter voter lists grouped by village distribution.",
      color: "#e65100",
      badge: "Location",
      icon: "🏘️",
    },
    {
      id: "booth",
      title: "By Booth / Part No.",
      description: "Browse voter rolls categorized by polling booth parts.",
      color: "#2e7d32",
      badge: "Booth Wise",
      icon: "🏛️",
    },
    {
      id: "gender",
      title: "By Gender",
      description: "Analyze voter distribution by Male, Female, and Others.",
      color: "#e91e63",
      badge: "Demographics",
      icon: "🚻",
    },
    {
      id: "age",
      title: "By Age Group",
      description:
        "Group voters by young, middle-aged, and senior demographics.",
      color: "#00897b",
      badge: "Age Brackets",
      icon: "📊",
    },
    {
      id: "caste",
      title: "By Caste & Category",
      description:
        "Categorized voter listing based on registered caste groups.",
      color: "#8e24aa",
      badge: "Category",
      icon: "👥",
    },
    {
      id: "status",
      title: "By Status (Active / Deleted / Additions)",
      description:
        "Filter active electoral roll, new additions, or deleted entries.",
      color: "#f57c00",
      badge: "Status",
      icon: "📋",
    },
    {
      id: "house",
      title: "By House Number Order",
      description:
        "Sequence voter roll according to residential house numbers.",
      color: "#43a047",
      badge: "Sequential",
      icon: "🏡",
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
            <Text style={styles.headerTitle}>Voter Lists & Categories</Text>
            <Text style={styles.headerSubtitle}>GOA Assembly Constituency</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Main Content List */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {listCategories.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.card}
            activeOpacity={0.7}
            onPress={() =>
              router.push({
                pathname: "/voters",
                params: { filter: item.id },
              })
            }
          >
            <View style={styles.cardInner}>
              {/* Icon Container */}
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

              {/* Text Info */}
              <View style={styles.textContainer}>
                <View style={styles.titleRow}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.badge}</Text>
                  </View>
                </View>
                <Text style={styles.cardDescription}>{item.description}</Text>
              </View>

              <Text style={styles.chevron}>›</Text>
            </View>
          </TouchableOpacity>
        ))}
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
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#222",
    flex: 1,
    marginRight: 6,
  },
  badge: {
    backgroundColor: "#f0f0f0",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 10,
    color: "#555",
    fontWeight: "600",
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
    marginLeft: 4,
  },
});
