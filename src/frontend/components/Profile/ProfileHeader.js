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
    <View style={styles.container}>
      <View style={styles.avatarContainer}>
        <Image
          source={{
            uri:
              profile.photoURL ||
              "https://ui-avatars.com/api/?name=" + encodeURIComponent(profile.displayName || "User") + "&background=255938&color=fff&size=400",
          }}
          style={styles.avatar}
        />
        <View style={styles.onlineBadge} />
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.name}>
          {profile.displayName || "User"}
        </Text>
        <Text style={styles.email}>
          {profile.email || ""}
        </Text>
        <View style={styles.bioContainer}>
          <Text style={styles.bio} numberOfLines={3}>
            {profile.bio || "Add a bio to tell others about yourself..."}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default ProfileHeader;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "transparent",
    paddingBottom: 0,
  },
  avatarContainer: {
    marginRight: 16,
    position: "relative",
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: "#255938",
  },
  onlineBadge: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#4ade80",
    borderWidth: 3,
    borderColor: "#fff",
  },
  infoContainer: {
    flex: 1,
    justifyContent: "center",
  },
  name: {
    fontSize: 24,
    fontWeight: "800",
    color: "#255938",
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  email: {
    fontSize: 13,
    color: "#B39283",
    marginBottom: 4,
    fontWeight: "500",
  },
  bioContainer: {
    backgroundColor: "transparent",
    paddingHorizontal: 0,
    paddingVertical: 0,
    paddingTop: 4,
    marginTop: 0,
  },
  bio: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    fontWeight: "400",
    letterSpacing: 0.2,
  },
});