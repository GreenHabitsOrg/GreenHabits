import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthContext } from '../../../context/AuthContext';
import { friendsService } from '../../../api/Friends/friendService';
import { userService } from '../../../api/User/userService';
import styles, { getTopThreeAvatarStyle } from './Styles/LeaderboardStyles';

const Leaderboard = () => {
  const { user } = useAuthContext();
  
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [currentUserRank, setCurrentUserRank] = useState(null);
  const [loading, setLoading] = useState(true);

  const toNumber = (value) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const formatCO2 = (value) => toNumber(value).toFixed(2);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    setLoading(true);
    return friendsService.subscribeToFriendsList(
      user.uid,
      async (friends) => {
        try {
          const currentUserData = await userService.getUserProfile(user.uid);
          const allUsers = [
            {
              id: user.uid,
              username: currentUserData?.displayName || 'You',
              photoURL: currentUserData?.photoURL || null,
              points: toNumber(currentUserData?.stats?.totalPoints),
              tasks: toNumber(currentUserData?.stats?.completedHabits),
              currentStreak: toNumber(currentUserData?.stats?.currentStreak),
              carbonSaved: toNumber(currentUserData?.stats?.carbonSaved),
              isCurrentUser: true,
            },
            ...friends.map(friend => ({
              id: friend.id,
              username: friend.username,
              photoURL: friend.photoURL,
              points: toNumber(friend.stats?.totalPoints),
              tasks: toNumber(friend.stats?.completedHabits),
              currentStreak: toNumber(friend.stats?.currentStreak),
              carbonSaved: toNumber(friend.stats?.carbonSaved),
              isCurrentUser: false,
            }))
          ];
          const sortedUsers = allUsers.sort((a, b) => {
            if (b.carbonSaved !== a.carbonSaved) return b.carbonSaved - a.carbonSaved;
            if (b.points !== a.points) return b.points - a.points;
            if (b.tasks !== a.tasks) return b.tasks - a.tasks;
            return (a.username || '').localeCompare(b.username || '');
          });
          setLeaderboardData(sortedUsers);
          setCurrentUserRank(sortedUsers.findIndex(u => u.isCurrentUser) + 1);
          setLoading(false);
        } catch (error) {
          console.error('Error loading leaderboard:', error);
          setLoading(false);
        }
      },
      (error) => {
        console.error('Leaderboard listener error:', error);
        setLoading(false);
      }
    );
  }, [user]);

  const getMedalConfig = (index) => {
    switch(index) {
      case 0:
        return { 
          medal: '🥇', 
          gradient: ['#FFD700', '#FFA500'], 
          borderColor: '#FFD700',
          shadowColor: '#FFD700',
          bgGradient: ['rgba(255, 215, 0, 0.15)', 'rgba(255, 165, 0, 0.08)']
        };
      case 1:
        return { 
          medal: '🥈', 
          gradient: ['#E8E8E8', '#C0C0C0'], 
          borderColor: '#C0C0C0',
          shadowColor: '#C0C0C0',
          bgGradient: ['rgba(192, 192, 192, 0.15)', 'rgba(168, 168, 168, 0.08)']
        };
      case 2:
        return { 
          medal: '🥉', 
          gradient: ['#CD7F32', '#B87333'], 
          borderColor: '#CD7F32',
          shadowColor: '#CD7F32',
          bgGradient: ['rgba(205, 127, 50, 0.15)', 'rgba(184, 115, 51, 0.08)']
        };
      default:
        return { 
          medal: null, 
          gradient: null, 
          borderColor: '#E0E0E0',
          shadowColor: 'transparent',
          bgGradient: null
        };
    }
  };

  if (loading) {
    return (
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.icon}>🏆</Text>
          <Text style={styles.title}>Top Eco Warriors</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#255938" />
          <Text style={styles.loadingText}>Loading leaderboard...</Text>
        </View>
      </View>
    );
  }

  if (leaderboardData.length === 0) {
    return (
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.icon}>🏆</Text>
          <Text style={styles.title}>Top Eco Warriors</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>👥</Text>
          <Text style={styles.emptyText}>Add friends to see the leaderboard!</Text>
          <Text style={styles.emptySubtext}>Build your eco squad to get started</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.icon}>🏆</Text>
        <Text style={styles.title}>Top Eco Warriors</Text>
      </View>

      <View style={styles.listContainer}>
        {leaderboardData.map((userData, index) => {
          const medalConfig = getMedalConfig(index);
          const isTopThree = index < 3;
          const rank = index + 1;
          
          return (
            <View key={userData.id} style={styles.userRowContainer}>
              {/* YOU Badge - Top Left Corner */}
              {userData.isCurrentUser && (
                <View style={styles.youBadgeTopLeft}>
                  <Text style={styles.youBadgeText}>YOU</Text>
                </View>
              )}
              
              <LinearGradient
                colors={medalConfig.bgGradient || ['transparent', 'transparent']}
                style={[
                  styles.userRow, 
                  index < leaderboardData.length - 1 && styles.borderBottom,
                  isTopThree && styles.topThreeRow,
                  userData.isCurrentUser && styles.currentUserRow
                ]}
              >
                {/* Rank Number - Left */}
                <View style={[
                  styles.rankBadge,
                  isTopThree && styles.topThreeRankBadge
                ]}>
                  <Text style={[
                    styles.rankNumber,
                    isTopThree && styles.topThreeRankNumber
                  ]}>
                    {rank}
                  </Text>
                </View>

                {/* Avatar Section with Medal Overlay */}
                <View style={styles.avatarContainer}>
                  <View style={[
                    styles.avatarWrapper,
                    isTopThree && getTopThreeAvatarStyle(medalConfig.borderColor)
                  ]}>
                    {userData.photoURL ? (
                      <Image 
                        source={{ uri: userData.photoURL }}
                        style={styles.avatar}
                      />
                    ) : (
                      <View style={styles.avatarPlaceholder}>
                        <Text style={styles.avatarPlaceholderText}>
                          {userData.username.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                    )}
                  </View>
                  
                  {/* Medal Badge for Top 3 */}
                  {isTopThree && medalConfig.medal && (
                    <View style={styles.medalOverlay}>
                      <LinearGradient
                        colors={medalConfig.gradient}
                        style={styles.medalBadge}
                      >
                        <Text style={styles.medalText}>{medalConfig.medal}</Text>
                      </LinearGradient>
                    </View>
                  )}
                </View>

                {/* User Info - Center */}
                <View style={styles.userInfo}>
                  <Text style={[
                    styles.userName,
                    isTopThree && styles.topThreeName
                  ]} numberOfLines={1}>
                    {userData.username}
                  </Text>
                  <View style={styles.statsRow}>
                    <Text style={styles.statsText}>
                      {userData.tasks} task{userData.tasks !== 1 ? 's' : ''} •
                    </Text>
                    <Text style={styles.statsText}>
                      {userData.points} pts •
                    </Text>
                    <Text style={styles.statsText}>
                      {userData.currentStreak} streak
                    </Text>
                  </View>
                </View>

                {/* Points Badge - Right */}
                <View style={[
                  styles.pointsBadge,
                  isTopThree && styles.topThreePointsBadge
                ]}>
                  <LinearGradient
                    colors={isTopThree ? medalConfig.gradient : ['#C5D9D0', '#B5C9C0']}
                    style={styles.pointsGradient}
                  >
                    <Text style={[
                      styles.pointsNumber,
                      isTopThree && styles.topThreePoints
                    ]}>
                      {formatCO2(userData.carbonSaved)}
                    </Text>
                    <Text style={[
                      styles.pointsLabel,
                      isTopThree && styles.topThreePointsLabel
                    ]}>
                      kg CO2
                    </Text>
                  </LinearGradient>
                </View>
              </LinearGradient>
            </View>
          );
        })}
      </View>

      {currentUserRank && (
        <View style={styles.yourRankSection}>
          <Text style={styles.rankIcon}>👤</Text>
          <Text style={styles.footerText}>
            You're ranked #{currentUserRank} {currentUserRank <= 3 && '🎉'}
          </Text>
        </View>
      )}
    </View>
  );
};

export default Leaderboard;