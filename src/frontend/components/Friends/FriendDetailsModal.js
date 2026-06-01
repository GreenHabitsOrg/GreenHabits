import React from 'react';
import { View, Text, Modal, TouchableOpacity, TouchableWithoutFeedback, Alert, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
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
              <LinearGradient
                colors={['rgba(37, 89, 56, 0.2)', 'rgba(197, 217, 208, 0.8)', 'rgba(37, 89, 56, 0.2)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.holoBar}
              />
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

              <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                  <Text style={styles.statLabel}>CO2 SAVED (KG)</Text>
                  <Text style={styles.statValue}>{friend.co2 ?? '0.00 kg'}</Text>
                </View>
                <View style={[styles.statCard, styles.statCardAlt]}>
                  <Text style={styles.statLabel}>TOTAL POINTS</Text>
                  <Text style={styles.statValue}>{friend.points ?? 0}</Text>
                </View>
                <View style={[styles.statCard, styles.statCardAlt2]}>
                  <Text style={styles.statLabel}>CURRENT STREAK</Text>
                  <Text style={styles.statValue}>{friend.streak ?? 0}</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statLabel}>TASKS COMPLETED</Text>
                  <Text style={styles.statValue}>{friend.tasks ?? 0}</Text>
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
