import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, TouchableOpacity, TouchableWithoutFeedback } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from './colors';

const AddFriendModal = ({ visible, onClose, onAddFriend }) => {
  const [friendName, setFriendName] = useState('');

  const handleAddFriend = () => {
    if (friendName.trim()) {
      onAddFriend(friendName.trim());
      setFriendName('');
      onClose();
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
              />

              <View style={styles.buttonRow}>
                <TouchableOpacity 
                  style={styles.cancelButton} 
                  onPress={onClose}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  onPress={handleAddFriend}
                  disabled={!friendName.trim()}
                >
                  <LinearGradient
                    colors={friendName.trim() ? ['#2d7a52', '#255938'] : ['#C5D9D0', '#DDE6DE']}
                    style={styles.addButton}
                  >
                    <Text style={[styles.addButtonText, !friendName.trim() && styles.disabledText]}>Send Request ✨</Text>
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
    fontSize: 26,
    fontWeight: '800',
    color: colors.darkgreen,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: colors.earth,
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 20,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 14,
    padding: 16,
    fontSize: 16,
    color: colors.darkgreen,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: colors.smallbox,
    width: '100%',
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    width: '100%',
  },
  cancelButton: {
    flex: 1,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderWidth: 2,
    borderColor: colors.earth,
  },
  cancelButtonText: {
    color: colors.earth,
    fontWeight: '700',
    fontSize: 15,
  },
  addButton: {
    flex: 1,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  disabledText: {
    color: colors.darkgreen,
  },
});

export default AddFriendModal;
