import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, TouchableOpacity, TouchableWithoutFeedback } from 'react-native';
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
          <TouchableWithoutFeedback>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Add Friend</Text>
              <Text style={styles.modalSubtitle}>Enter your friend's username</Text>
              
              <TextInput
                style={styles.input}
                placeholder="Username"
                placeholderTextColor="#8c6b5d"
                value={friendName}
                onChangeText={setFriendName}
                autoCapitalize="none"
              />

              <View style={styles.buttonRow}>
                <TouchableOpacity 
                  style={[styles.button, styles.cancelButton]} 
                  onPress={onClose}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.button, styles.addButton]} 
                  onPress={handleAddFriend}
                >
                  <Text style={styles.addButtonText}>Send Request</Text>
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
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: colors.fundal,
    borderRadius: 20,
    padding: 25,
    width: '85%',
    maxWidth: 400,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.darkgreen,
    marginBottom: 10,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: colors.earth,
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    backgroundColor: colors.bigbox,
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    color: colors.darkgreen,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.smallbox,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: colors.bigbox,
    borderWidth: 1,
    borderColor: colors.smallbox,
  },
  cancelButtonText: {
    color: colors.darkgreen,
    fontWeight: '600',
    fontSize: 16,
  },
  addButton: {
    backgroundColor: colors.darkgreen,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default AddFriendModal;
