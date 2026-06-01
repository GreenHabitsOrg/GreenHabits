import { View, Text } from "react-native";
import styles, { getIconBackgroundStyle } from "./Styles/ProfileStatsStyles";

const Stat = ({ icon, value, label, color, decimals }) => (
  <View style={styles.stat}>
    <View style={[styles.iconContainer, getIconBackgroundStyle(color)]}>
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
          label="Validated Tasks"
          color="#1f5c3b"
        />
        <Stat
          icon="🔥"
          value={stats.currentStreak || 0}
          label="Streak"
          color="#ff6b35"
        />
        <Stat
          icon="⭐"
          value={stats.totalPoints || 0}
          label="EcoPoints"
          color="#B39283"
        />
        <Stat
          icon="🌱"
          value={stats.carbonSaved || 0}
          label="CO₂ Saved (kg)"
          color="#2d7a52"
          decimals={2}
        />
      </View>
    </View>
  );
};

export default ProfileStats;