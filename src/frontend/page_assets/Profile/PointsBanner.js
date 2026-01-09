import React from "react";
import { View, Text, StyleSheet } from "react-native";

const PointsBanner = ({ profile }) => {
  const availablePoints = profile.stats?.availablePoints || 0;
  const totalPoints = profile.stats?.totalPoints || 0;
  
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        {profile.displayName || "You"}, have
      </Text>
      <Text style={styles.points}>
        {availablePoints} Eco Points!
      </Text>
      <Text style={styles.subtext}>
        {totalPoints} total earned • Go redeem your prizes!
      </Text>
    </View>
  );
};

export default PointsBanner;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#e9ddcf",
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderRadius: 40,
    alignItems: "center",
    marginBottom: 24,
  },
  text: {
    fontSize: 14,
    color: "#3b5d4a",
  },
  points: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1f5c3b",
    marginVertical: 4,
  },
  subtext: {
    fontSize: 13,
    color: "#4f5f54",
    textAlign: "center",
  },
});