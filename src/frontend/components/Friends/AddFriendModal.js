import React, { useState } from 'react';
import { View, Text, Modal, TextInput, TouchableOpacity, TouchableWithoutFeedback, Alert, ActivityIndicator } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { friendRequestService } from '../../../api/Friends/friendRequestService';
import styles from './Styles/AddFriendModalStyles';

const AddFriendModal = ({ visible, onClose, onAddFriend }) => {
  const [friendName, setFriendName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddFriend = async () => {
    if (friendName.trim()) {
      try {
        setLoading(true);
        await friendRequestService.sendFriendRequest(friendName.trim());
        
        Alert.alert(
          'Success! 🎉',
          `Friend request sent to ${friendName.trim()}`,
          [{ text: 'OK' }]
        );
        
        if (onAddFriend) {
          onAddFriend(friendName.trim());
        }
        
        setFriendName('');
        onClose();
      } catch (error) {
        console.error('Error sending friend request:', error);
        Alert.alert(
          'Error',
          error.message || 'Failed to send friend request',
          [{ text: 'OK' }]
        );
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          <BlurView intensity={30} tint="dark" style={styles.blurView} />
          <TouchableWithoutFeedback>
            <View style={styles.modalContent}>
              <Text style={styles.modalEmoji}>🤝</Text>
              <Text style={styles.modalTitle}>Add New Friend</Text>
              <Text style={styles.modalSubtitle}>Enter your friend's username to send a request</Text>
              
              <TextInput
                style={styles.input}
                placeholder="Username"
                placeholderTextColor="#B39283"
                value={friendName}
                onChangeText={setFriendName}
                autoCapitalize="none"
                editable={!loading}
              />

              <View style={styles.buttonRow}>
                <TouchableOpacity 
                  style={styles.cancelButton} 
                  onPress={onClose}
                  disabled={loading}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.addButtonContainer}
                  onPress={handleAddFriend}
                  disabled={!friendName.trim() || loading}
                >
                  <LinearGradient
                    colors={friendName.trim() && !loading ? ['#2d7a52', '#255938'] : ['#C5D9D0', '#DDE6DE']}
                    style={styles.addButton}
                  >
                    {loading ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={[styles.addButtonText, (!friendName.trim() || loading) && styles.disabledText]}>
                        Send Request
                      </Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default AddFriendModal;