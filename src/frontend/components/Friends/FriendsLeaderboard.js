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
        streak: toNumber(friend.stats?.currentStreak),
        stats: friend.stats || {},
      }));

    if (currentUserId) {
      normalizedFriends.push({
        id: currentUserId,
        username: 'You',
        points: toNumber(myStats?.totalPoints),
        tasks: toNumber(myStats?.completedHabits),
        carbonSaved: toNumber(myStats?.carbonSaved),
        streak: toNumber(myStats?.currentStreak),
        stats: myStats || {},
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
    const allUsers = getAllUsers(friends, myStats);
    const sorted = sortUsers(allUsers);
    const myPosition = sorted.findIndex((u) => u.id === auth.currentUser?.uid);
    setUserRank(myPosition >= 0 ? myPosition + 1 : null);
  };

  const getTopUsers = () => {
    const allUsers = getAllUsers(friends, currentUserStats);
    const sorted = sortUsers(allUsers);
    return sorted.slice(0, 3);
  };

  const topUsers = getTopUsers();

  // Aranjament vizual: stânga=2nd, centru=1st, dreapta=3rd
  const podiumUsers =
    topUsers.length >= 2
      ? [
          { ...topUsers[1], originalRank: 1 },
          { ...topUsers[0], originalRank: 0 },
          topUsers[2] ? { ...topUsers[2], originalRank: 2 } : null,
        ].filter(Boolean)
      : topUsers.map((user, index) => ({ ...user, originalRank: index }));

  const getMedalEmoji = (rank) => {
    if (rank === 0) return '🥇';
    if (rank === 1) return '🥈';
    if (rank === 2) return '🥉';
    return '🏅';
  };

  const getRankSuffix = (rank) => {
    if (rank === 1) return 'st';
    if (rank === 2) return 'nd';
    if (rank === 3) return 'rd';
    return 'th';
  };

  // Înălțimi podium: loc 1 cel mai înalt
  const getPodiumHeight = (rank) => {
    if (rank === 0) return 250;  // loc 1
    if (rank === 1) return 220;  // loc 2
    return 190;                  // loc 3
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Top Eco-Warriors</Text>
      <Text style={styles.subtitle}>Ranked by CO₂ Saved (kg)</Text>

      {topUsers.length > 0 ? (
        <>
          <View style={styles.podiumContainer}>
            {podiumUsers.map((user) => {
              const isCurrentUser = user.id === auth.currentUser?.uid;
              const rank = user.originalRank;
              const podiumHeight = getPodiumHeight(rank);

              const gradientColors =
                rank === 0
                  ? ['#FFD700', '#F59E0B']
                  : rank === 1
                  ? ['#CBD5E1', '#94A3B8']
                  : ['#D97706', '#92400E'];

              return (
                <View
                  key={user.id}
                  style={[styles.podiumItem, getPodiumItemOffsetStyle(rank)]}
                >
                  <LinearGradient
                    colors={gradientColors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    style={[styles.podiumCard, getPodiumCardHeightStyle(podiumHeight)]}
                  >
                    {/* Medal + rank number */}
                    <Text style={styles.podiumMedal}>{getMedalEmoji(rank)}</Text>

                    {/* Username */}
                    <Text style={styles.podiumName} numberOfLines={2} adjustsFontSizeToFit>
                      {isCurrentUser ? 'You' : user.username}
                    </Text>

                    {/* Separator */}
                    <View style={styles.separator} />

                    {/* CO₂ value */}
                    <Text style={styles.podiumCo2} adjustsFontSizeToFit numberOfLines={1}>
                      {formatCO2(user.carbonSaved)}
                    </Text>
                    <Text style={styles.podiumCo2Label}>CO₂ Saved (kg)</Text>

                    {/* Separator */}
                    <View style={styles.separator} />

                    {/* Tasks + EcoPoints */}
                    <Text style={styles.podiumMetaLine} numberOfLines={1} adjustsFontSizeToFit>
                      {user.tasks}
                    </Text>
                    <Text style={styles.podiumMetaSubLabel}>Validated Tasks</Text>

                    <Text style={styles.podiumMetaLine} numberOfLines={1} adjustsFontSizeToFit>
                      {user.points}
                    </Text>
                    <Text style={styles.podiumMetaSubLabel}>EcoPoints</Text>
                  </LinearGradient>
                </View>
              );
            })}
          </View>

          {userRank && (
            <View style={styles.yourPosition}>
              <Text style={styles.positionText}>
                Your rank:{' '}
                <Text style={styles.positionRank}>
                  {userRank}
                  {getRankSuffix(userRank)}
                </Text>
              </Text>
              {currentUserStats && (
                <Text style={styles.positionSubtext}>
                  CO₂ Saved: {formatCO2(currentUserStats?.carbonSaved)} kg •{' '}
                  Validated Tasks: {toNumber(currentUserStats?.completedHabits)}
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