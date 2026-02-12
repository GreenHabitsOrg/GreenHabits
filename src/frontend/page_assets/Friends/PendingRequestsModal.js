import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TouchableWithoutFeedback, ScrollView } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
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
          <BlurView intensity={30} tint="dark" style={styles.blurView} />
          <TouchableWithoutFeedback>
            <View style={styles.modalContent}>
              <Text style={styles.modalEmoji}>📬</Text>
              <Text style={styles.modalTitle}>Friend Requests</Text>
              <Text style={styles.modalSubtitle}>Manage your pending connections</Text>
              
              <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Received</Text>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{receivedRequests.length}</Text>
                    </View>
                  </View>
                  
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
                    <View style={styles.emptyState}>
                      <Text style={styles.emptyEmoji}>🌱</Text>
                      <Text style={styles.emptyText}>No pending requests</Text>
                    </View>
                  )}
                </View>

                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Sent</Text>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{formattedSentRequests.length}</Text>
                    </View>
                  </View>
                  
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
                    <View style={styles.emptyState}>
                      <Text style={styles.emptyEmoji}>✨</Text>
                      <Text style={styles.emptyText}>No sent requests</Text>
                    </View>
                  )}
                </View>
              </ScrollView>

              <TouchableOpacity onPress={onClose}>
                <LinearGradient
                  colors={['#2d7a52', '#255938']}
                  style={styles.closeButton}
                >
                  <Text style={styles.closeButtonText}>Close</Text>
                </LinearGradient>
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
    width: '90%',
    maxWidth: 450,
    maxHeight: '85%',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  modalEmoji: {
    fontSize: 56,
    textAlign: 'center',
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
    fontWeight: '500',
  },
  scrollContainer: {
    maxHeight: 400,
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.darkgreen,
  },
  badge: {
    backgroundColor: colors.smallbox,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.darkgreen,
  },
  emptyState: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 16,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  emptyText: {
    color: colors.earth,
    fontStyle: 'italic',
    fontWeight: '500',
  },
  closeButton: {
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: colors.darkgreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  closeButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
});

export default PendingRequestsModal;
