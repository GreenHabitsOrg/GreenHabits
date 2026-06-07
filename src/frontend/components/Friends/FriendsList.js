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

  const toNumber = (value) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const formatCO2 = (value) => `${toNumber(value).toFixed(2)} kg`;

  const getSortedFriends = (friendsList) =>
    [...friendsList].sort((a, b) => {
      const aStats = a.stats || {};
      const bStats = b.stats || {};
      const aCo2 = toNumber(aStats.carbonSaved);
      const bCo2 = toNumber(bStats.carbonSaved);
      if (bCo2 !== aCo2) return bCo2 - aCo2;
      const aPoints = toNumber(aStats.totalPoints);
      const bPoints = toNumber(bStats.totalPoints);
      if (bPoints !== aPoints) return bPoints - aPoints;
      const aTasks = toNumber(aStats.completedHabits);
      const bTasks = toNumber(bStats.completedHabits);
      if (bTasks !== aTasks) return bTasks - aTasks;
      return (a.username || '').localeCompare(b.username || '');
    });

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
            getSortedFriends(friends).map((friend, index) => {
              const friendStats = friend.stats || {};
              const tasks = toNumber(friendStats.completedHabits);
              const points = toNumber(friendStats.totalPoints);
              const streak = toNumber(friendStats.currentStreak);
              const co2Value = toNumber(friendStats.carbonSaved);
              const co2 = formatCO2(friendStats.carbonSaved);

              return (
                <FriendItem
                  key={friend.id}
                  rank={index + 1}
                  username={friend.username}
                  photoURL={friend.photoURL}
                  tasks={tasks}
                  points={points}
                  streak={streak}
                  co2Value={co2Value}
                  onPress={() =>
                    handleOpenFriendDetails({
                      id: friend.id,
                      username: friend.username,
                      photoURL: friend.photoURL,
                      tasks,
                      points,
                      streak,
                      co2: co2Value.toFixed(2),
                    })
                  }
                />
              );
            })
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
