import React, { useState, useEffect } from 'react';
import { StatusBar, View, Text, ActivityIndicator } from 'react-native';
import { Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FriendsLeaderboard from '../components/Friends/FriendsLeaderboard';
import FriendsList from '../components/Friends/FriendsList';
import { friendsService } from '../../api/Friends/friendService';
import styles from '../components/Friends/Styles/FriendsPageStyles';

export default function Friends() {
  const scrollY = new Animated.Value(0);
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch friends la încărcarea paginii
  useEffect(() => {
    loadFriends();
  }, []);

  const loadFriends = async () => {
    try {
      setLoading(true);
      const friendsList = await friendsService.getFriendsList();
      setFriends(friendsList);
    } catch (error) {
      console.error('Error loading friends:', error);
      setError('Failed to load friends');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptFriend = async () => {
    // Reîncarcă lista după accept
    await loadFriends();
  };

  const handleRemoveFriend = async (friendId) => {
    try {
      await friendsService.removeFriend(friendId);
      // Reîncarcă lista
      await loadFriends();
    } catch (error) {
      console.error('Error removing friend:', error);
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
            onRefresh={loadFriends}
          />
        </Animated.ScrollView>
      </SafeAreaView>
    </View>
  );
}
