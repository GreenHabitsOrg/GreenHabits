import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from './colors';

const FriendItem = ({ username, tasks, co2, streak }) => (
  <View style={styles.friendItem}>
    <View style={styles.avatarContainer}>
      <View style={styles.avatarPlaceholder}>
        <Text style={styles.avatarText}>{username.charAt(0).toUpperCase()}</Text>
      </View>
    </View>
    <View style={styles.friendInfo}>
      <Text style={styles.username}>{username}</Text>
      <View style={styles.statsContainer}>
        <Text style={styles.statText}>{tasks} tasks</Text>
        <Text style={styles.statText}>{co2} CO2</Text>
        <Text style={styles.statText}>{streak} day streak</Text>
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  friendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  avatarContainer: {
    marginRight: 15,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.smallbox,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.darkgreen,
  },
  friendInfo: {
    flex: 1,
  },
  username: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.darkgreen,
    marginBottom: 4,
  },
  statsContainer: {
    flexDirection: 'column',
  },
  statText: {
    fontSize: 12,
    color: colors.earth,
    marginBottom: 2,
  },
});

export default FriendItem;
