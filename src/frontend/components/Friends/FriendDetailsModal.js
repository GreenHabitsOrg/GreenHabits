import React from 'react';
import { View, Text, Modal, TouchableOpacity, TouchableWithoutFeedback, Alert, Image } from 'react-native';
import styles from './Styles/FriendDetailsModalStyles';

const FriendDetailsModal = ({ visible, friend, onClose, onRemoveFriend }) => {
  if (!friend) return null;

  const handleRemoveFriend = () => {
    Alert.alert(
      'Remove Friend',
      `Are you sure you want to remove ${friend.username} from your friends?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            if (onRemoveFriend) {
              onRemoveFriend(friend.id);
            }
          }
        }
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      statusBarTranslucent={true}
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          <View style={styles.backdrop} />
          <TouchableWithoutFeedback>
            <View style={styles.modalContent}>
              <View style={styles.avatarRing}>
                {friend.photoURL ? (
                  <Image source={{ uri: friend.photoURL }} style={styles.avatar} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Text style={styles.avatarText}>{friend.username.charAt(0).toUpperCase()}</Text>
                  </View>
                )}
              </View>

              <Text style={styles.title}>Friend Profile</Text>
              <Text style={styles.username}>{friend.username}</Text>

              <View style={styles.statsRow}>
                <View style={styles.statBadge}>
                  <Text style={styles.statIcon}>✓</Text>
                  <Text style={styles.statText}>{friend.tasks}</Text>
                </View>
                <View style={styles.statBadge}>
                  <Text style={styles.statIcon}>🌍</Text>
                  <Text style={styles.statText}>{friend.co2}</Text>
                </View>
                <View style={styles.statBadge}>
                  <Text style={styles.statIcon}>🔥</Text>
                  <Text style={styles.statText}>{friend.streak}d</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.removeButton} onPress={handleRemoveFriend}>
                <Text style={styles.removeButtonText}>Remove Friend</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <Text style={styles.closeButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default FriendDetailsModal;
