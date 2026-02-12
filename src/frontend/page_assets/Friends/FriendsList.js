import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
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

      <View style={styles.friendsCard}>
        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={true}
          nestedScrollEnabled={true}
        >
          {friends.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🌱</Text>
              <Text style={styles.emptyText}>No friends yet</Text>
              <Text style={styles.emptySubtext}>Add friends to start your eco journey together!</Text>
            </View>
          ) : (
            friends.map((friend, index) => (
              <FriendItem
                key={index}
                username={friend.username}
                tasks={friend.tasks}
                co2={friend.co2}
                streak={friend.streak}
              />
            ))
          )}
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
    marginBottom: 20,
  },
  friendsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: 'rgba(197, 217, 208, 0.3)',
  },
  scrollView: {
    maxHeight: 400,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.darkgreen,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.earth,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});

export default FriendsList;
