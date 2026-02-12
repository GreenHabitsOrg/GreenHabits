import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from './colors';

const FriendItem = ({ username, tasks, co2, streak }) => (
  <View style={styles.friendItem}>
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
  </View>
);

const styles = StyleSheet.create({
  friendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(197, 217, 208, 0.3)',
  },
  avatarGradient: {
    borderRadius: 25,
    padding: 2,
    marginRight: 12,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.darkgreen,
  },
  friendInfo: {
    flex: 1,
  },
  username: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.darkgreen,
    marginBottom: 6,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bigbox,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  statIcon: {
    fontSize: 12,
  },
  statText: {
    fontSize: 12,
    color: colors.darkgreen,
    fontWeight: '600',
  },
});

export default FriendItem;
