import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, TouchableOpacity, TouchableWithoutFeedback, Alert, ActivityIndicator } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from './colors';
import { friendRequestService } from '../../../api/Friends/friendRequestService';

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
                        Send Request ✨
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

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  blurView: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    backgroundColor: colors.fundal,
    borderRadius: 24,
    padding: 28,
    width: '85%',
    maxWidth: 400,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    alignItems: 'center',
  },
  modalEmoji: {
    fontSize: 56,
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.darkgreen,
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#7A8B82',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  input: {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    color: colors.darkgreen,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#C5D9D0',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: 'rgba(197, 217, 208, 0.3)',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#C5D9D0',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.darkgreen,
  },
  addButton: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
  },
  disabledText: {
    color: '#B39283',
  },
});

export default AddFriendModal;