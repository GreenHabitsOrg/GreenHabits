import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import styles from './Styles/FriendItemStyles';

const FriendItem = ({ username, photoURL, tasks, co2, streak, onPress }) => {
  return (
    <TouchableOpacity style={styles.friendItem} activeOpacity={0.9} onPress={onPress}>
      {photoURL ? (
        <Image source={{ uri: photoURL }} style={styles.avatar} />
      ) : (
        <LinearGradient
          colors={['#C5D9D0', '#DDE6DE']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.avatarGradient}
        >
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarText}>{username.charAt(0).toUpperCase()}</Text>
          </View>
        </LinearGradient>
      )}
      
      <View style={styles.friendInfo}>
        <Text style={styles.username}>{username}</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBadge}>
            <Text style={styles.statIcon}>✓</Text>
            <Text style={styles.statText}>{tasks}</Text>
          </View>
          <View style={styles.statBadge}>
            <Text style={styles.statIcon}>🌍</Text>
            <Text style={styles.statText}>{co2}</Text>
          </View>
          <View style={styles.statBadge}>
            <Text style={styles.statIcon}>🔥</Text>
            <Text style={styles.statText}>{streak}d</Text>
          </View>
        </View>
      </View>

      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );
};

export default FriendItem;