import React, { useState, useEffect } from 'react';
import { View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { auth } from '../../../firebase_config/firebase';
import { userService } from '../../../api/User/userService';
import styles, {
  getPodiumCardHeightStyle,
  getPodiumItemOffsetStyle,
} from './Styles/FriendsLeaderboardStyles';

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
                    getPodiumItemOffsetStyle(rank)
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
                    style={[styles.podiumCard, getPodiumCardHeightStyle(podiumHeight)]}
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

export default FriendsLeaderboard;