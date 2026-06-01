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

  const toNumber = (value) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const formatCO2 = (value) => toNumber(value).toFixed(2);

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

  const getAllUsers = (friendsList, myStats) => {
    const currentUserId = auth.currentUser?.uid;
    const normalizedFriends = friendsList
      .filter((friend) => friend.id !== currentUserId)
      .map((friend) => ({
        id: friend.id,
        username: friend.username || 'Friend',
        points: toNumber(friend.stats?.totalPoints),
        tasks: toNumber(friend.stats?.completedHabits),
        carbonSaved: toNumber(friend.stats?.carbonSaved),
        stats: friend.stats || {}
      }));

    if (currentUserId) {
      normalizedFriends.push({
        id: currentUserId,
        username: 'You',
        points: toNumber(myStats?.totalPoints),
        tasks: toNumber(myStats?.completedHabits),
        carbonSaved: toNumber(myStats?.carbonSaved),
        stats: myStats || {}
      });
    }

    return normalizedFriends;
  };

  const sortUsers = (users) =>
    [...users].sort((a, b) => {
      if (b.carbonSaved !== a.carbonSaved) return b.carbonSaved - a.carbonSaved;
      if (b.points !== a.points) return b.points - a.points;
      if (b.tasks !== a.tasks) return b.tasks - a.tasks;
      return (a.username || '').localeCompare(b.username || '');
    });

  const calculateRank = (myStats) => {
    // Folosește funcția centralizată pentru a obține toți userii
    const allUsers = getAllUsers(friends, myStats);
    const sorted = sortUsers(allUsers);
    const myPosition = sorted.findIndex((u) => u.id === auth.currentUser?.uid);
    setUserRank(myPosition >= 0 ? myPosition + 1 : null);
  };

  // Obține top 3 useri (include prieteni + current user)
  const getTopUsers = () => {
    const allUsers = getAllUsers(friends, currentUserStats);
    const sorted = sortUsers(allUsers);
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
      <Text style={styles.subtitle}>Ranked by CO2 saved</Text>
      
      {topUsers.length > 0 ? (
        <>
          <View style={styles.podiumContainer}>
            {podiumUsers.map((user, index) => {
              // Verifică dacă user-ul este current user
              const isCurrentUser = user.id === auth.currentUser?.uid;
              const rank = user.originalRank; // Rank-ul real pentru culori și medalii
              
              // Înălțimi diferite pentru efect olimpic (1st cel mai înalt)
              const podiumHeight = rank === 0 ? 200 : rank === 1 ? 165 : 140;
              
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
                    <Text style={styles.podiumName}>
                      {isCurrentUser ? '👤 You' : user.username}
                    </Text>
                    <Text style={styles.podiumCo2}>
                      {formatCO2(user.carbonSaved)} kg CO2
                    </Text>
                    <Text style={styles.podiumMeta}>
                      {user.tasks} tasks • {user.points} pts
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
                  {formatCO2(currentUserStats?.carbonSaved)} kg CO2 • {toNumber(currentUserStats?.completedHabits)} tasks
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