import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';

const ProfileHeader = ({ profile }) => {
  console.log("[ProfileHeader] profile data:", {
    displayName: profile.displayName,
    email: profile.email,
    level: profile.stats?.level,
    totalPoints: profile.stats?.totalPoints
  });

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={['#1f5c3b', '#2d7a52']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        <View style={styles.avatarContainer}>
          <Image
            source={{
              uri:
                profile.photoURL ||
                "https://ui-avatars.com/api/?name=" + encodeURIComponent(profile.displayName || "User") + "&background=1f5c3b&color=fff&size=400",
            }}
            style={styles.avatar}
          />
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.name}>
            {profile.displayName || "User"}
          </Text>
          <Text style={styles.email}>
            {profile.email || ""}
          </Text>
          <Text style={styles.bio}>
            {profile.bio || "No bio yet - add one to tell others about yourself!"}
          </Text>
        </View>
      </LinearGradient>
    </View>
  );
};

export default ProfileHeader;

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 32,
    marginTop: -20,
    marginHorizontal: -20,
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 60,
    paddingBottom: 32,
    paddingHorizontal: 24,
    paddingLeft: 16,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarContainer: {
    marginRight: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 4,
    borderColor: "#fff",
  },
  infoContainer: {
    flex: 1,
    justifyContent: "center",
  },
  name: {
    fontSize: 26,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  email: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.85)",
    marginBottom: 8,
  },
  bio: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.75)",
    fontStyle: "italic",
    lineHeight: 18,
  },
});