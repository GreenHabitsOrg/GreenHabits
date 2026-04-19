import React from "react";
import { View, Text, Image } from "react-native";
import styles from "./Styles/ProfileHeaderStyles";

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
