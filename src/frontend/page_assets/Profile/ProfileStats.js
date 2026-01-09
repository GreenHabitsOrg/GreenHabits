import { View, Text, StyleSheet } from "react-native";

const Stat = ({ value, label }) => (
  <View style={styles.stat}>
    <View style={styles.circle}>
      <Text style={styles.value}>{value}</Text>
    </View>
    <Text style={styles.label}>{label}</Text>
  </View>
);

const ProfileStats = ({ profile }) => {
  const stats = profile.stats || {};
  
  return (
    <View style={styles.container}>
      <Stat
        value={stats.completedHabits || 0}
        label="Habits Completed"
      />
      <Stat
        value={stats.currentStreak || 0}
        label="Day Streak"
      />
      <Stat
        value={profile.totalRewardsRedeemed || 0}
        label="Redeemed Rewards"
      />
      <Stat
        value={stats.carbonSaved || 0}
        label="CO₂ Saved (kg)"
      />
    </View>
  );
};

export default ProfileStats;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#e9ddcf",
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  stat: {
    flex: 1,
    alignItems: "center",
  },
  circle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#d6e3d6",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  value: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1f5c3b",
  },
  label: {
    fontSize: 10,
    color: "#555",
    textAlign: "center",
  },
});