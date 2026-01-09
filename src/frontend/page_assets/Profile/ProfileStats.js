import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';

const Stat = ({ value, label }) => (
  <View style={styles.stat}>
    <LinearGradient
      colors={['#c6e2d3', '#d6e3d6']}
      style={styles.circle}
    >
      <Text style={styles.value}>{value}</Text>
    </LinearGradient>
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
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  stat: {
    flex: 1,
    alignItems: "center",
  },
  circle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    shadowColor: "#1f5c3b",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  value: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1f5c3b",
    letterSpacing: 0.3,
  },
  label: {
    fontSize: 10,
    color: "#555",
    textAlign: "center",
    fontWeight: "600",
    paddingHorizontal: 4,
  },
});