import React, { useState, useEffect } from 'react';
import { StyleSheet, StatusBar, View, Text, ActivityIndicator } from 'react-native';
import { Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FriendsLeaderboard from '../page_assets/Friends/FriendsLeaderboard';
import FriendsList from '../page_assets/Friends/FriendsList';
import NavBar from '../page_assets/Common/NavBar';
import { friendsService } from '../../api/Friends/friendService';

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
      
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>

        <Animated.ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 }]}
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

        <NavBar scrollY={scrollY} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#F5EFE6',
    position: 'relative',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#255938',
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  
  // Decorative Background Blobs
  backgroundBlobTop: {
    position: 'absolute',
    top: -100,
    right: -60,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#C5D9D0',
    opacity: 0.5,
  },
  backgroundBlobBottom: {
    position: 'absolute',
    bottom: -80,
    left: -40,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: '#DDE6DE',
    opacity: 0.4,
  },

  // Header Styles
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 8,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#255938',
    letterSpacing: -0.5,
  },
  headerTitleAccent: {
    fontSize: 32,
    fontWeight: '800',
    color: '#2d7a52',
    letterSpacing: -0.5,
    marginTop: -8,
  },
  friendCountBadge: {
    backgroundColor: 'rgba(45, 122, 82, 0.15)',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#2d7a52',
  },
  friendCountValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#255938',
  },
  friendCountLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2d7a52',
    marginTop: -2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  subHeader: {
    fontSize: 15,
    color: '#7A8B82',
    marginBottom: 24,
    fontWeight: '500',
    lineHeight: 22,
  },
});