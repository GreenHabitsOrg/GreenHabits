import React, { useState } from 'react';
import { StyleSheet, StatusBar, View } from 'react-native';
import { Animated } from 'react-native';

import FriendsHeader from '../page_assets/Friends/FriendsHeader';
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
      <StatusBar barStyle="light-content" backgroundColor="#255938" />

      <Animated.ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 90 }]}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        <FriendsHeader />
        <FriendsLeaderboard friends={friends} />
        <FriendsList friends={friends} onAcceptFriend={handleAcceptFriend} />
      </Animated.ScrollView>

      <NavBar scrollY={scrollY} />
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#F5EFE6',
  },
  scrollContent: {
    flexGrow: 1,
  },
});
