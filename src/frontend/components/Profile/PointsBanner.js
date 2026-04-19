import React from "react";
import { View, Text } from "react-native";
import styles from "./Styles/PointsBannerStyles";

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
