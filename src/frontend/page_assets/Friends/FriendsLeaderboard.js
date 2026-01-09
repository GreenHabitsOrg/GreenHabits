import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from './colors';

const FriendsLeaderboard = ({ friends }) => {
  // Sort friends by tasks (descending) and take top 3
  const topFriends = [...friends]
    .sort((a, b) => parseInt(b.tasks) - parseInt(a.tasks))
    .slice(0, 3)
    .map(friend => ({
      name: friend.username,
      tasks: `${friend.tasks} tasks`,
      points: `${parseInt(friend.tasks) * 10} EcoPoints` // Calculate points based on tasks
    }));

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Friends Leaderboard</Text>
      
      <View style={styles.listContainer}>
        {topFriends.map((friend, index) => (
          <View 
            key={index} 
            style={[
              styles.friendRow,
              index === topFriends.length - 1 && styles.lastFriendRow // Remove border on last item
            ]}
          >
            <Text style={styles.friendName}>{friend.name}</Text>
            <Text style={styles.friendTasks}>{friend.tasks}</Text>
            <Text style={styles.friendPoints}>{friend.points}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.positionText}>You are on the 4th position</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bigbox,
    margin: 20,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.darkgreen,
    marginBottom: 15,
    textAlign: 'center',
  },
  listContainer: {
    backgroundColor: colors.fundal,
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
  },
  friendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  lastFriendRow: {
    borderBottomWidth: 0, // Remove border on last item
  },
  friendName: {
    fontWeight: 'bold',
    color: colors.darkgreen,
    flex: 1,
    fontSize: 16,
  },
  friendTasks: {
    color: colors.earth,
    flex: 1,
    fontSize: 14,
    textAlign: 'center',
  },
  friendPoints: {
    color: colors.darkgreen,
    flex: 1,
    fontSize: 14,
    textAlign: 'right',
    fontWeight: '600',
  },
  positionText: {
    textAlign: 'center',
    color: colors.darkgreen,
    fontWeight: 'bold',
    fontSize: 16,
    marginTop: 5,
  }
});

export default FriendsLeaderboard;
