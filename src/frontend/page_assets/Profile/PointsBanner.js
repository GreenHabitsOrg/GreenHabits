import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';

const PointsBanner = ({ profile }) => {
  const availablePoints = profile.stats?.availablePoints || 0;
  const totalPoints = profile.stats?.totalPoints || 0;
  
  return (
    <LinearGradient
      colors={['#e9ddcf', '#f5eee3']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <Text style={styles.text}>
        {profile.displayName || "You"}, you have
      </Text>
      <Text style={styles.points}>
        {availablePoints} Eco Points!
      </Text>
      <Text style={styles.subtext}>
        {totalPoints} total earned • Go redeem your rewards!
      </Text>
    </LinearGradient>
  );
};

export default PointsBanner;

const styles = StyleSheet.create({
  container: {
    paddingVertical: 24,
    paddingHorizontal: 28,
    borderRadius: 24,
    alignItems: "center",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  text: {
    fontSize: 15,
    color: "#3b5d4a",
    fontWeight: "500",
  },
  points: {
    fontSize: 36,
    fontWeight: "800",
    color: "#1f5c3b",
    marginVertical: 6,
    letterSpacing: 0.5,
  },
  subtext: {
    fontSize: 13,
    color: "#4f5f54",
    textAlign: "center",
    fontWeight: "500",
  },
});