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

  const getAllUsersWithPoints = (friendsList, currentUserStats) => {
  // TODO: Creează array-ul allUsers similar cu cel din calculateRank
  // Trebuie să returnezi un array cu TOȚI userii (prieteni + current user)
  // Fiecare user trebuie să aibă: id, username, points, stats (obiectul complet)
  
  const allUsers = [
    ...friendsList.map(f => ({
      id: f.id,
      username: f.username,
      points: f.stats?.totalPoints || 0,
      stats: f.stats || {}
    })),{
      id:auth.currentUser?.uid,
      username: 'You',
      points: currentUserStats?.totalPoints || 0,
      stats: currentUserStats || {}
    }
    
  ];
  
  return allUsers;
};

  const calculateRank = (myStats) => {
    // Folosește funcția centralizată pentru a obține toți userii
    const allUsers = getAllUsersWithPoints(friends, myStats);

    // Sortează după puncte (descending)
    const sorted = allUsers.sort((a, b) => b.points - a.points);

    // Găsește poziția current user
    const myPosition = sorted.findIndex(u => u.id === auth.currentUser?.uid);
    setUserRank(myPosition + 1); // +1 pentru că index începe de la 0
  };

  // Obține top 3 useri (include prieteni + current user)
  const getTopUsers = () => {
    if (!currentUserStats) {
      // Dacă nu avem stats pentru current user, arată doar prietenii
      return [...friends]
        .sort((a, b) => (b.stats?.totalPoints || 0) - (a.stats?.totalPoints || 0))
        .slice(0, 3);
    }
  
    // Combină toți userii și sortează
    const allUsers = getAllUsersWithPoints(friends, currentUserStats);
    const sorted = allUsers.sort((a, b) => b.points - a.points);
    
    // Returnează top 3
    return sorted.slice(0, 3);
  };

  const topUsers = getTopUsers();

  const podiumUsers = topUsers.length >=2 ? [
    {... topUsers[1], originalRank : 1},
    {... topUsers[0], originalRank : 0},
    topUsers[2] ? {... topUsers[2], originalRank : 2} : null
  ].filter(Boolean)
  : topUsers.map((user, index)=> ({...user, originalRank: index}));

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
      
      {topUsers.length > 0 ? (
        <>
          <View style={styles.podiumContainer}>
            {podiumUsers.map((user, index) => {
              // Verifică dacă user-ul este current user
              const isCurrentUser = user.id === auth.currentUser?.uid;
              const rank = user.originalRank; // Rank-ul real pentru culori și medalii
              
              // Înălțimi diferite pentru efect olimpic (1st cel mai înalt)
              const podiumHeight = rank === 0 ? 180 : rank === 1 ? 150 : 130;
              
              return (
                <View 
                  key={user.id} 
                  style={[
                    styles.podiumItem,
                    { marginTop: rank === 0 ? 0 : rank === 1 ? 30 : 50 } // 1st mai sus
                  ]}
                >
                  <LinearGradient
                    colors={
                      rank === 0 
                        ? ['#FFD700', '#FFA500'] 
                        : rank === 1 
                        ? ['#C0C0C0', '#A9A9A9'] 
                        : ['#CD7F32', '#8B4513']
                    }
                    style={[styles.podiumCard, { minHeight: podiumHeight }]}
                  >
                    <Text style={styles.podiumMedal}>{getMedalEmoji(rank)}</Text>
                    <Text style={styles.podiumName} numberOfLines={1}>
                      {isCurrentUser ? '👤 You' : user.username}
                    </Text>
                    <Text style={styles.podiumTasks}>
                      {user.stats?.completedHabits || 0} tasks
                    </Text>
                    <Text style={styles.podiumPoints}>
                      {user.stats?.totalPoints || user.points || 0} pts
                    </Text>
                  </LinearGradient>
                </View>
              );
            })}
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
    alignItems: 'flex-end', // Aliniază la bază pentru efect podium
    marginBottom: 20,
    paddingHorizontal: 8,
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