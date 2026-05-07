import React, { useState, useEffect } from 'react';
import { StatusBar, View, Text, ActivityIndicator } from 'react-native';
import { Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FriendsLeaderboard from '../components/Friends/FriendsLeaderboard';
import FriendsList from '../components/Friends/FriendsList';
import { friendsService } from '../../api/Friends/friendService';
import { useAuthContext } from '../../context/AuthContext';
import styles from '../components/Friends/Styles/FriendsPageStyles';

export default function Friends() {
  const scrollY = new Animated.Value(0);
  const { user } = useAuthContext();
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    return friendsService.subscribeToFriendsList(
      user.uid,
      (updatedFriends) => {
        setFriends(updatedFriends);
        setLoading(false);
      },
      (err) => {
        console.error('Friends listener error:', err);
        setError('Failed to load friends');
        setLoading(false);
      }
    );
  }, [user]);

  const handleAcceptFriend = () => {
    // listener updates the list automatically
  };

  const handleRemoveFriend = async (friendId) => {
    try {
      await friendsService.removeFriend(friendId);
      // listener updates the list automatically
    } catch (err) {
      console.error('Error removing friend:', err);
    }
  };

  if (loading) {
    return (
      <View style={[styles.mainContainer, styles.centerContent]}>
        <ActivityIndicator size="large" color="#255938" />
        <Text style={styles.loadingText}>Loading friends...</Text>
      </View>
    );
  }

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5EFE6" />

      {/* Decorative Blobs */}
      <View style={styles.backgroundBlobTop} />
      <View style={styles.backgroundBlobBottom} />

      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>

        <Animated.ScrollView
          contentContainerStyle={[styles.scrollContent, styles.scrollContentExtraBottom]}
          showsVerticalScrollIndicator={false}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
          scrollEventThrottle={16}
        >
          {/* Modern Header */}
          <View style={styles.headerContainer}>
            <View>
              <Text style={styles.headerTitle}>Your Friends</Text>
              <Text style={styles.headerTitleAccent}>Community</Text>
            </View>

            <View style={styles.friendCountBadge}>
              <Text style={styles.friendCountValue}>{friends.length}</Text>
              <Text style={styles.friendCountLabel}>Friends</Text>
            </View>
          </View>

          <Text style={styles.subHeader}>
            Connect with eco-warriors and track your progress together!
          </Text>

          <FriendsLeaderboard friends={friends} />
          <FriendsList
            friends={friends}
            onAcceptFriend={handleAcceptFriend}
            onRemoveFriend={handleRemoveFriend}
          />
        </Animated.ScrollView>
      </SafeAreaView>
    </View>
  );
}
