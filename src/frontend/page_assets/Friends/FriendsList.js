import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import AddFriendModal from './AddFriendModal';
import PendingRequestsModal from './PendingRequestsModal';
import FriendItem from './FriendItem';
import FriendsListHeader from './FriendsListHeader';
import { colors } from './colors';

const FriendsList = ({ friends, onAcceptFriend }) => {
  const [isAddFriendModalVisible, setIsAddFriendModalVisible] = useState(false);
  const [isPendingRequestsModalVisible, setIsPendingRequestsModalVisible] = useState(false);
  const [sentRequests, setSentRequests] = useState([]);

  const handleAddFriend = (username) => {
    setSentRequests([...sentRequests, username]);
  };

  return (
    <View style={styles.container}>
      <FriendsListHeader
        onAddFriend={() => setIsAddFriendModalVisible(true)}
        onShowRequests={() => setIsPendingRequestsModalVisible(true)}
      />

      <View style={styles.friendsContainer}>
        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
        >
          {friends.map((friend, index) => (
            <FriendItem
              key={index}
              username={friend.username}
              tasks={friend.tasks}
              co2={friend.co2}
              streak={friend.streak}
            />
          ))}
        </ScrollView>
      </View>

      <AddFriendModal 
        visible={isAddFriendModalVisible}
        onClose={() => setIsAddFriendModalVisible(false)}
        onAddFriend={handleAddFriend}
      />

      <PendingRequestsModal
        visible={isPendingRequestsModalVisible}
        onClose={() => setIsPendingRequestsModalVisible(false)}
        sentRequests={sentRequests}
        onAcceptFriend={onAcceptFriend}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  friendsContainer: {
    backgroundColor: colors.bigbox,
    borderRadius: 15,
    padding: 15,
    marginBottom: 20,
  },
  scrollView: {
    maxHeight: 600,
  },
});

export default FriendsList;
