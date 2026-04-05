import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useAuthContext } from '../../../context/AuthContext';
import { friendsService } from '../../../api/Friends/friendService';
import { userService } from '../../../api/User/userService';

const Leaderboard = () => {
  const navigation = useNavigation();
  const { user } = useAuthContext();
  
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [currentUserRank, setCurrentUserRank] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboardData();
  }, [user]);

  const loadLeaderboardData = async () => {
    try {
      setLoading(true);

      if (!user) {
        setLoading(false);
        return;
      }

      // 1. Fetch friends list
      const friends = await friendsService.getFriendsList();

      // 2. Fetch current user data
      const currentUserData = await userService.getUserProfile(user.uid);

      // 3. Combine all users (friends + current user)
      const allUsers = [
        {
          id: user.uid,
          username: currentUserData?.displayName || 'You',
          photoURL: currentUserData?.photoURL || null,
          points: currentUserData?.stats?.totalPoints || 0,
          tasks: currentUserData?.stats?.completedHabits || 0,
          isCurrentUser: true,
        },
        ...friends.map(friend => ({
          id: friend.id,
          username: friend.username,
          photoURL: friend.photoURL,
          points: friend.stats.totalPoints,
          tasks: friend.stats.completedHabits,
          isCurrentUser: false,
        }))
      ];

      // 4. Sort by points (descending)
      const sortedUsers = allUsers.sort((a, b) => b.points - a.points);

      // 5. Find current user rank
      const userRank = sortedUsers.findIndex(u => u.isCurrentUser) + 1;
      
      setLeaderboardData(sortedUsers);
      setCurrentUserRank(userRank);
      setLoading(false);

    } catch (error) {
      console.error('Error loading leaderboard:', error);
      setLoading(false);
    }
  };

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
      <TouchableOpacity 
        style={styles.card}
        onPress={() => navigation.navigate('Friends')}
        activeOpacity={0.8}
      >
        <View style={styles.headerRow}>
          <Text style={styles.icon}>🏆</Text>
          <Text style={styles.title}>Top Eco Warriors</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>👥</Text>
          <Text style={styles.emptyText}>Add friends to see the leaderboard!</Text>
          <Text style={styles.emptySubtext}>Tap here to add friends</Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => navigation.navigate('Friends')}
      activeOpacity={0.8}
    >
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
                    isTopThree && { borderColor: medalConfig.borderColor, borderWidth: 3 }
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
                  <Text style={styles.userTasks}>
                    {userData.tasks} task{userData.tasks !== 1 ? 's' : ''} • {userData.points} pts
                  </Text>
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
                      {userData.points}
                    </Text>
                    <Text style={[
                      styles.pointsLabel,
                      isTopThree && styles.topThreePointsLabel
                    ]}>
                      pts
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
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginBottom: 100,
    paddingVertical: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 28,
    marginRight: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#255938',
  },
  listContainer: {
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    padding: 12,
    marginBottom: 20,
  },
  userRowContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  topThreeRow: {
    paddingVertical: 18,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  currentUserRow: {
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  borderBottom: {
    // Removed border, using margin instead
  },
  
  // Rank Badge (Left)
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  topThreeRankBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
  },
  rankNumber: {
    fontSize: 16,
    fontWeight: '800',
    color: '#757575',
  },
  topThreeRankNumber: {
    fontSize: 18,
    color: '#255938',
  },
  
  // Avatar Section
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatarWrapper: {
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
    backgroundColor: '#DDE6DE',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  avatar: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#C5D9D0',
  },
  avatarPlaceholderText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#255938',
  },
  
  // Medal Overlay for Top 3
  medalOverlay: {
    position: 'absolute',
    bottom: -4,
    right: -4,
  },
  medalBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  medalText: {
    fontSize: 14,
  },
  
  // User Info (Center)
  userInfo: {
    flex: 1,
    marginRight: 12,
  },
  userName: {
    fontWeight: '700',
    color: '#255938',
    fontSize: 16,
    marginBottom: 4,
  },
  topThreeName: {
    fontSize: 17,
    fontWeight: '800',
  },
  // YOU Badge - Top Left Corner
  youBadgeTopLeft: {
    position: 'absolute',
    top: -6,
    left: 8,
    backgroundColor: '#4CAF50',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    zIndex: 10,
    elevation: 6,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  youBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  userTasks: {
    color: '#757575',
    fontSize: 13,
    fontWeight: '500',
  },
  
  // Points Badge (Right)
  pointsBadge: {
    minWidth: 70,
  },
  topThreePointsBadge: {
    minWidth: 80,
  },
  pointsGradient: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  pointsNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: '#255938',
  },
  topThreePoints: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  pointsLabel: {
    fontSize: 11,
    color: '#255938',
    fontWeight: '600',
    marginTop: -2,
  },
  topThreePointsLabel: {
    color: '#FFFFFF',
    opacity: 0.9,
  },
  
  // Footer Section
  yourRankSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#C5D9D0',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 16,
    marginTop: 8,
  },
  rankIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  footerText: {
    color: '#255938',
    fontWeight: '700',
    fontSize: 16,
  },
  
  // Loading State
  loadingContainer: {
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#255938',
    fontSize: 14,
    fontWeight: '600',
  },
  
  // Empty State
  emptyContainer: {
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    color: '#255938',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
    textAlign: 'center',
  },
  emptySubtext: {
    color: '#757575',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});

export default Leaderboard;