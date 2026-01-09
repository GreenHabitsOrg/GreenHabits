import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";

const ProfileHeader = ({ profile }) => {
  console.log("[ProfileHeader] profile data:", {
    displayName: profile.displayName,
    email: profile.email,
    level: profile.stats?.level,
    totalPoints: profile.stats?.totalPoints
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        <Image
          source={{
            uri:
              profile.photoURL ||
              "https://i.pravatar.cc/150?img=3",
          }}
          style={styles.avatar}
        />

        <View>
          <Text style={styles.name}>
            {profile.displayName || "User"}
          </Text>
          <Text style={styles.handle}>
            Level {profile.stats?.level || 1} • {profile.stats?.totalPoints || 0} pts
          </Text>
        </View>
      </View>
    </View>
  );
};

export default ProfileHeader;

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 24,
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1f5c3b",
    paddingVertical: 16,
    paddingRight: 24,
    borderTopRightRadius: 24,
    borderBottomRightRadius: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginLeft: -20,
    marginRight: 16,
    borderWidth: 3,
    borderColor: "#f3ede4",
  },
  name: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 4,
  },
  handle: {
    fontSize: 13,
    color: "#d6e3d6",
  },
});