import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import styles from './Styles/FriendItemStyles';

const FriendItem = ({ rank, username, photoURL, tasks, points, streak, co2Value, onPress }) => {
  const co2Display = Number.isFinite(co2Value) ? co2Value.toFixed(2) : '0.00';

  return (
    <TouchableOpacity style={styles.friendItem} activeOpacity={0.9} onPress={onPress}>
      <LinearGradient
        colors={['rgba(255, 255, 255, 0.95)', 'rgba(221, 230, 222, 0.7)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.friendItemSurface}
      >
        <View style={styles.surfaceGlow} />
        <View style={styles.rankBadge}>
          <Text style={styles.rankText}>{rank}</Text>
        </View>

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
            <Text style={styles.statsText}>Tasks {tasks}</Text>
            <Text style={styles.statsDivider}>•</Text>
            <Text style={styles.statsText}>Points {points}</Text>
            <Text style={styles.statsDivider}>•</Text>
            <Text style={styles.statsText}>Streak {streak}d</Text>
          </View>
        </View>

        <View style={styles.co2Badge}>
          <Text style={styles.co2Value}>{co2Display}</Text>
          <Text style={styles.co2Label}>kg CO2</Text>
        </View>

        <Text style={styles.chevron}>›</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

export default FriendItem;