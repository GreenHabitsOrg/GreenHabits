import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';

const Stat = ({ icon, value, label, color, decimals }) => (
  <View style={styles.stat}>
    <View style={[styles.iconContainer, { backgroundColor: color + '15' }]}>
      <Text style={styles.icon}>{icon}</Text>
    </View>
    <Text style={styles.value}>
      {decimals ? (typeof value === 'number' ? value.toFixed(decimals) : '0.00') : value}
    </Text>
    <Text style={styles.label}>{label}</Text>
  </View>
);

const ProfileStats = ({ profile }) => {
  const stats = profile.stats || {};
  
  return (
    <View>
      <Text style={styles.sectionTitle}>🌍 Your Impact</Text>
      <View style={styles.container}>
        <Stat
          icon="✓"
          value={stats.completedHabits || 0}
          label="Habits"
          color="#1f5c3b"
        />
        <Stat
          icon="🔥"
          value={stats.currentStreak || 0}
          label="Day Streak"
          color="#ff6b35"
        />
        <Stat
          icon="🎁"
          value={profile.totalRewardsRedeemed || 0}
          label="Rewards"
          color="#B39283"
        />
        <Stat
          icon="🌱"
          value={stats.carbonSaved || 0}
          label="CO₂ Saved"
          color="#2d7a52"
          decimals={2}
        />
      </View>
    </View>
  );
};

export default ProfileStats;

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1f5c3b",
    marginBottom: 16,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 4,
  },
  stat: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.4)",
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(31, 92, 59, 0.1)",
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  icon: {
    fontSize: 24,
  },
  value: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1f5c3b",
    marginBottom: 4,
  },
  label: {
    fontSize: 10,
    color: "#666",
    textAlign: "center",
    fontWeight: "600",
    lineHeight: 13,
  },
});