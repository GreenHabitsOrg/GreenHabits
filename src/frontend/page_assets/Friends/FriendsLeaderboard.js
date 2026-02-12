import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from './colors';

const FriendsLeaderboard = ({ friends }) => {
  // Sort friends by tasks (descending) and take top 3
  const topFriends = [...friends]
    .sort((a, b) => parseInt(b.tasks) - parseInt(a.tasks))
    .slice(0, 3);

  const getMedalEmoji = (index) => {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return '🏅';
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Top Eco-Warriors</Text>
      <Text style={styles.subtitle}>This month's leaderboard</Text>
      
      <View style={styles.podiumContainer}>
        {topFriends.map((friend, index) => (
          <View key={index} style={styles.podiumItem}>
            <LinearGradient
              colors={index === 0 ? ['#FFD700', '#FFA500'] : index === 1 ? ['#C0C0C0', '#A9A9A9'] : ['#CD7F32', '#8B4513']}
              style={styles.podiumCard}
            >
              <Text style={styles.podiumMedal}>{getMedalEmoji(index)}</Text>
              <Text style={styles.podiumName} numberOfLines={1}>{friend.username}</Text>
              <Text style={styles.podiumTasks}>{friend.tasks} tasks</Text>
              <Text style={styles.podiumPoints}>{parseInt(friend.tasks) * 10} pts</Text>
            </LinearGradient>
          </View>
        ))}
      </View>

      <View style={styles.yourPosition}>
        <Text style={styles.positionText}>Your rank: <Text style={styles.positionRank}>4th</Text></Text>
        <Text style={styles.positionSubtext}>Keep going to climb up!</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(37, 89, 56, 0.1)',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.darkgreen,
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: colors.earth,
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '500',
  },
  podiumContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  podiumItem: {
    flex: 1,
    marginHorizontal: 4,
  },
  podiumCard: {
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 160,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  podiumMedal: {
    fontSize: 40,
    marginBottom: 10,
  },
  podiumName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 6,
    textAlign: 'center',
  },
  podiumTasks: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
    marginBottom: 4,
  },
  podiumPoints: {
    fontSize: 16,
    fontWeight: '800',
    color: '#fff',
  },
  yourPosition: {
    backgroundColor: colors.bigbox,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  positionText: {
    fontSize: 16,
    color: colors.darkgreen,
    fontWeight: '600',
    marginBottom: 4,
  },
  positionRank: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.darkgreen,
  },
  positionSubtext: {
    fontSize: 12,
    color: colors.earth,
    fontStyle: 'italic',
  },
});

export default FriendsLeaderboard;
