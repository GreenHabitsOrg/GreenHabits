import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView } from 'react-native';
import AddFriendModal from './AddFriendModal';
import PendingRequestsModal from './PendingRequestsModal';
import FriendItem from './FriendItem';
import FriendDetailsModal from './FriendDetailsModal';
import FriendsListHeader from './FriendsListHeader';
import { friendRequestService } from '../../../api/Friends/friendRequestService';
import { useAuthContext } from '../../../context/AuthContext';
import styles from './Styles/FriendsListStyles';

const FriendsList = ({ friends, onAcceptFriend, onRemoveFriend }) => {
  const { user } = useAuthContext();
  const [isAddFriendModalVisible, setIsAddFriendModalVisible] = useState(false);
  const [isPendingRequestsModalVisible, setIsPendingRequestsModalVisible] = useState(false);
  const [isFriendDetailsVisible, setIsFriendDetailsVisible] = useState(false);
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);

  useEffect(() => {
    if (!user) { setPendingRequestsCount(0); return; }
    return friendRequestService.subscribeToReceivedRequests(
      user.uid,
      (requests) => setPendingRequestsCount(requests.length),
      (err) => { console.error('Received requests listener error:', err); setPendingRequestsCount(0); }
    );
  }, [user]);

  const handleAddFriend = () => {
    // friends list updates via real-time listener
  };

  const handleAcceptFriend = async () => {
    if (onAcceptFriend) {
      await onAcceptFriend();
    }
    // badge updates via real-time listener
  };

  const handleClosePendingRequestsModal = () => {
    setIsPendingRequestsModalVisible(false);
    // badge updates via real-time listener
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
                co2={`${parseFloat((friend.stats?.carbonSaved || 0).toFixed(2))}kg`}
                streak={friend.stats?.currentStreak || 0}
                onPress={() =>
                  handleOpenFriendDetails({
                    id: friend.id,
                    username: friend.username,
                    photoURL: friend.photoURL,
                    tasks: friend.stats?.completedHabits || 0,
                    co2: `${parseFloat((friend.stats?.carbonSaved || 0).toFixed(2))}kg`,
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
