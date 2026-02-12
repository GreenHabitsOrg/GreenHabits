import React, { useState } from 'react';
import { StyleSheet, StatusBar, View, Text } from 'react-native';
import { Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FriendsLeaderboard from '../page_assets/Friends/FriendsLeaderboard';
import FriendsList from '../page_assets/Friends/FriendsList';
import NavBar from '../page_assets/Common/NavBar';
import { friendsData } from '../page_assets/Friends/FriendsData';

export default function Friends() {
  const scrollY = new Animated.Value(0);
  const [friends, setFriends] = useState(friendsData);

  const handleAcceptFriend = (username) => {
    // Add new friend to the list
    const newFriend = {
      username: username,
      tasks: '0',
      co2: '0kg',
      streak: '0'
    };
    setFriends([...friends, newFriend]);
  };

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
          <FriendsList friends={friends} onAcceptFriend={handleAcceptFriend} />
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
    backgroundColor: '#E9DCC3',
    opacity: 0.5,
  },
  
  // Modern Header
  headerContainer: {
    paddingHorizontal: 24,
    paddingTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '300',
    color: '#255938',
  },
  headerTitleAccent: {
    fontSize: 40,
    fontWeight: '800',
    color: '#255938',
    marginTop: -5,
  },
  subHeader: {
    color: '#B39283',
    paddingHorizontal: 24,
    marginBottom: 20,
    fontSize: 14,
    fontWeight: '600',
  },
  
  // Friend Count Badge
  friendCountBadge: {
    backgroundColor: '#255938',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#255938',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  friendCountValue: {
    color: '#F5EFE6',
    fontWeight: 'bold',
    fontSize: 20,
  },
  friendCountLabel: {
    color: '#C5D9D0',
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
});
