import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TouchableWithoutFeedback, ScrollView } from 'react-native';
import RequestItem from './RequestItem';
import { colors } from './colors';

const PendingRequestsModal = ({ visible, onClose, sentRequests = [], onAcceptFriend }) => {
  const [receivedRequests, setReceivedRequests] = useState([
    { username: 'AlexGreen22' },
    { username: 'EcoWarrior99' },
  ]);

  const formattedSentRequests = sentRequests.map(username => ({ username }));

  const handleAccept = (username) => {
    setReceivedRequests(receivedRequests.filter(req => req.username !== username));
    if (onAcceptFriend) {
      onAcceptFriend(username);
    }
  };

  const handleDecline = (username) => {
    setReceivedRequests(receivedRequests.filter(req => req.username !== username));
  };

  const handleCancel = (username) => {
    console.log('Canceling request to:', username);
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
              <Text style={styles.modalTitle}>Pending Requests</Text>
              
              <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Received ({receivedRequests.length})</Text>
                  {receivedRequests.length > 0 ? (
                    receivedRequests.map((request, index) => (
                      <RequestItem
                        key={`received-${index}`}
                        username={request.username}
                        type="received"
                        onAccept={handleAccept}
                        onDecline={handleDecline}
                      />
                    ))
                  ) : (
                    <Text style={styles.emptyText}>No pending requests</Text>
                  )}
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Sent ({formattedSentRequests.length})</Text>
                  {formattedSentRequests.length > 0 ? (
                    formattedSentRequests.map((request, index) => (
                      <RequestItem
                        key={`sent-${index}`}
                        username={request.username}
                        type="sent"
                        onCancel={handleCancel}
                      />
                    ))
                  ) : (
                    <Text style={styles.emptyText}>No sent requests</Text>
                  )}
                </View>
              </ScrollView>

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
    width: '90%',
    maxWidth: 450,
    maxHeight: '80%',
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
    marginBottom: 20,
    textAlign: 'center',
  },
  scrollContainer: {
    maxHeight: 400,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.earth,
    marginBottom: 10,
  },
  emptyText: {
    color: colors.earth,
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 15,
  },
  closeButton: {
    backgroundColor: colors.darkgreen,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },
  closeButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default PendingRequestsModal;
