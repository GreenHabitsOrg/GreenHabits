import React, { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import AddFriendModal from './AddFriendModal';
import PendingRequestsModal from './PendingRequestsModal';
import FriendItem from './FriendItem';
import FriendsListHeader from './FriendsListHeader';
import styles from './Styles/FriendsListStyles';

const FriendsList = ({ friends, onAcceptFriend, onRemoveFriend, onRefresh }) => {
  const [isAddFriendModalVisible, setIsAddFriendModalVisible] = useState(false);
  const [isPendingRequestsModalVisible, setIsPendingRequestsModalVisible] = useState(false);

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
            friends.map((friend) => (
              <FriendItem
                key={friend.id}
                friendId={friend.id}
                username={friend.username}
                photoURL={friend.photoURL}
                tasks={friend.stats?.completedHabits || 0}
                co2={`${friend.stats?.carbonSaved || 0}kg`}
                streak={friend.stats?.currentStreak || 0}
                onRemove={onRemoveFriend}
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
        onAcceptFriend={handleAcceptFriend}
      />
    </View>
  );
};

export default FriendsList;