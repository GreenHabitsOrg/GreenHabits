import React from "react";
import { View, Text, StyleSheet } from "react-native";

const PointsBanner = ({ profile }) => {
  const availablePoints = profile.stats?.availablePoints || 0;
  const totalPoints = profile.stats?.totalPoints || 0;
  
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        {profile.displayName || "You"}, you have
      </Text>
      <Text style={styles.points}>
        {availablePoints}
      </Text>
      <Text style={styles.pointsLabel}>Eco Points</Text>
      <Text style={styles.subtext}>
        {totalPoints} total earned • Go redeem your rewards!
      </Text>
    </View>
  );
};

export default PointsBanner;

const styles = StyleSheet.create({
  container: {
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: "center",
    backgroundColor: "transparent",
    marginTop: 20,
  },
  text: {
    fontSize: 15,
    color: "#666",
    fontWeight: "500",
    marginBottom: 8,
  },
  points: {
    fontSize: 56,
    fontWeight: "900",
    color: "#255938",
    letterSpacing: -1,
    lineHeight: 60,
  },
  pointsLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f5c3b",
    marginTop: -4,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  subtext: {
    fontSize: 13,
    color: "#888",
    textAlign: "center",
    fontWeight: "400",
    marginTop: 4,
  },
});