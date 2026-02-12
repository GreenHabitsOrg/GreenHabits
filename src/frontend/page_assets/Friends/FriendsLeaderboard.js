import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from './colors';
import { auth } from '../../../firebase_config/firebase';
import { userService } from '../../../api/User/userService';

const FriendsLeaderboard = ({ friends }) => {
  const [currentUserStats, setCurrentUserStats] = useState(null);
  const [userRank, setUserRank] = useState(null);

  useEffect(() => {
    loadCurrentUserStats();
  }, [friends]);

  const loadCurrentUserStats = async () => {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) return;

      const userProfile = await userService.getUserProfile(currentUser.uid);
      if (userProfile) {
        setCurrentUserStats(userProfile.stats);
        calculateRank(userProfile.stats);
      }
    } catch (error) {
      console.error('Error loading current user stats:', error);
    }
  };

  const calculateRank = (myStats) => {
    // Creează un array cu toți userii (prieteni + eu)
    const allUsers = [
      ...friends.map(f => ({
        id: f.id,
        username: f.username,
        points: f.stats?.totalPoints || 0
      })),
      {
        id: auth.currentUser?.uid,
        username: 'You',
        points: myStats?.totalPoints || 0
      }
    ];

    // Sortează după puncte
    const sorted = allUsers.sort((a, b) => b.points - a.points);

    // Găsește poziția mea
    const myPosition = sorted.findIndex(u => u.id === auth.currentUser?.uid);
    setUserRank(myPosition + 1); // +1 pentru că index începe de la 0
  };

  // Sortează prietenii după totalPoints (descending) și ia top 3
  const topFriends = [...friends]
    .sort((a, b) => (b.stats?.totalPoints || 0) - (a.stats?.totalPoints || 0))
    .slice(0, 3);

  const getMedalEmoji = (index) => {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return '🏅';
  };

  const getRankSuffix = (rank) => {
    if (rank === 1) return 'st';
    if (rank === 2) return 'nd';
    if (rank === 3) return 'rd';
    return 'th';
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Top Eco-Warriors</Text>
      <Text style={styles.subtitle}>Ranked by total points</Text>
      
      {topFriends.length > 0 ? (
        <>
          <View style={styles.podiumContainer}>
            {topFriends.map((friend, index) => (
              <View key={friend.id} style={styles.podiumItem}>
                <LinearGradient
                  colors={
                    index === 0 
                      ? ['#FFD700', '#FFA500'] 
                      : index === 1 
                      ? ['#C0C0C0', '#A9A9A9'] 
                      : ['#CD7F32', '#8B4513']
                  }
                  style={styles.podiumCard}
                >
                  <Text style={styles.podiumMedal}>{getMedalEmoji(index)}</Text>
                  <Text style={styles.podiumName} numberOfLines={1}>
                    {friend.username}
                  </Text>
                  <Text style={styles.podiumTasks}>
                    {friend.stats?.completedHabits || 0} tasks
                  </Text>
                  <Text style={styles.podiumPoints}>
                    {friend.stats?.totalPoints || 0} pts
                  </Text>
                </LinearGradient>
              </View>
            ))}
          </View>

          {userRank && (
            <View style={styles.yourPosition}>
              <Text style={styles.positionText}>
                Your rank: {' '}
                <Text style={styles.positionRank}>
                  {userRank}{getRankSuffix(userRank)}
                </Text>
              </Text>
              {currentUserStats && (
                <Text style={styles.positionSubtext}>
                  {currentUserStats.totalPoints || 0} points • {currentUserStats.completedHabits || 0} tasks completed
                </Text>
              )}
            </View>
          )}
        </>
      ) : (
        <View style={styles.emptyLeaderboard}>
          <Text style={styles.emptyEmoji}>🏆</Text>
          <Text style={styles.emptyText}>Add friends to see the leaderboard!</Text>
        </View>
      )}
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
    fontWeight: '500',
  },
  emptyLeaderboard: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: colors.earth,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default FriendsLeaderboard;