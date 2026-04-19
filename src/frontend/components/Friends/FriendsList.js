import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView } from 'react-native';
import AddFriendModal from './AddFriendModal';
import PendingRequestsModal from './PendingRequestsModal';
import FriendItem from './FriendItem';
import FriendDetailsModal from './FriendDetailsModal';
import FriendsListHeader from './FriendsListHeader';
import { friendRequestService } from '../../../api/Friends/friendRequestService';
import styles from './Styles/FriendsListStyles';

const FriendsList = ({ friends, onAcceptFriend, onRemoveFriend, onRefresh }) => {
  const [isAddFriendModalVisible, setIsAddFriendModalVisible] = useState(false);
  const [isPendingRequestsModalVisible, setIsPendingRequestsModalVisible] = useState(false);
  const [isFriendDetailsVisible, setIsFriendDetailsVisible] = useState(false);
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);

  useEffect(() => {
    loadPendingRequestsCount();
  }, []);

  const loadPendingRequestsCount = async () => {
    try {
      const receivedRequests = await friendRequestService.getReceivedRequests();
      setPendingRequestsCount(receivedRequests.length);
    } catch (error) {
      console.error('Error loading pending requests count:', error);
      setPendingRequestsCount(0);
    }
  };

  const handleAddFriend = () => {
    // Reîncarcă după ce adaugi (opțional, pentru a actualiza badge-ul de requests)
    if (onRefresh) {
      onRefresh();
    }
  };

  const handleAcceptFriend = async () => {
    // Reîncarcă lista după accept
    if (onAcceptFriend) {
      await onAcceptFriend();
    }
    await loadPendingRequestsCount();
  };

  const handleClosePendingRequestsModal = async () => {
    setIsPendingRequestsModalVisible(false);
    await loadPendingRequestsCount();
  };

  const handleOpenFriendDetails = (friend) => {
    setSelectedFriend(friend);
    setIsFriendDetailsVisible(true);
  };

  const handleCloseFriendDetails = () => {
    setIsFriendDetailsVisible(false);
    setSelectedFriend(null);
  };

  const handleRemoveSelectedFriend = async () => {
    if (!selectedFriend || !onRemoveFriend) return;
    await onRemoveFriend(selectedFriend.id);
    handleCloseFriendDetails();
  };

  return (
    <View style={styles.container}>
      <FriendsListHeader
        onAddFriend={() => setIsAddFriendModalVisible(true)}
        onShowRequests={() => setIsPendingRequestsModalVisible(true)}
        pendingRequestsCount={pendingRequestsCount}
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
            friends.map((friend) => (
              <FriendItem
                key={friend.id}
                username={friend.username}
                photoURL={friend.photoURL}
                tasks={friend.stats?.completedHabits || 0}
                co2={`${friend.stats?.carbonSaved || 0}kg`}
                streak={friend.stats?.currentStreak || 0}
                onPress={() =>
                  handleOpenFriendDetails({
                    id: friend.id,
                    username: friend.username,
                    photoURL: friend.photoURL,
                    tasks: friend.stats?.completedHabits || 0,
                    co2: `${friend.stats?.carbonSaved || 0}kg`,
                    streak: friend.stats?.currentStreak || 0
                  })
                }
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
        onClose={handleClosePendingRequestsModal}
        onAcceptFriend={handleAcceptFriend}
        onRequestsUpdated={setPendingRequestsCount}
      />

      <FriendDetailsModal
        visible={isFriendDetailsVisible}
        friend={selectedFriend}
        onClose={handleCloseFriendDetails}
        onRemoveFriend={handleRemoveSelectedFriend}
      />
    </View>
  );
};

export default FriendsList;