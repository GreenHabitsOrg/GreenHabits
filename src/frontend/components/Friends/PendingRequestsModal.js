import React, { useState, useEffect } from 'react';
import { View, Text, Modal, TouchableOpacity, TouchableWithoutFeedback, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import RequestItem from './RequestItem';
import { friendRequestService } from '../../../api/Friends/friendRequestService';
import styles from './Styles/PendingRequestsModalStyles';

const PendingRequestsModal = ({ visible, onClose, onAcceptFriend, onRequestsUpdated }) => {
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Încarcă requests când se deschide modal-ul
  useEffect(() => {
    if (visible) {
      loadRequests();
    }
  }, [visible]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const [received, sent] = await Promise.all([
        friendRequestService.getReceivedRequests(),
        friendRequestService.getSentRequests()
      ]);
      setReceivedRequests(received);
      setSentRequests(sent);
      if (onRequestsUpdated) {
        onRequestsUpdated(received.length);
      }
    } catch (error) {
      console.error('Error loading requests:', error);
      Alert.alert('Error', 'Failed to load friend requests');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (senderId) => {
    try {
      setRefreshing(true);
      await friendRequestService.acceptFriendRequest(senderId);
      
      Alert.alert('Success! 🎉', 'Friend request accepted');
      
      // Reîncarcă requests
      await loadRequests();
      
      // Notifică componenta părinte să reîncarce friends
      if (onAcceptFriend) {
        onAcceptFriend();
      }
    } catch (error) {
      console.error('Error accepting friend request:', error);
      Alert.alert('Error', error.message || 'Failed to accept friend request');
    } finally {
      setRefreshing(false);
    }
  };

  const handleDecline = async (senderId) => {
    try {
      setRefreshing(true);
      await friendRequestService.declineFriendRequest(senderId);
      
      Alert.alert('Declined', 'Friend request declined');
      
      // Reîncarcă requests
      await loadRequests();
    } catch (error) {
      console.error('Error declining friend request:', error);
      Alert.alert('Error', error.message || 'Failed to decline friend request');
    } finally {
      setRefreshing(false);
    }
  };

  const handleCancel = async (recipientId) => {
    try {
      setRefreshing(true);
      await friendRequestService.cancelSentRequest(recipientId);
      
      Alert.alert('Cancelled', 'Friend request cancelled');
      
      // Reîncarcă requests
      await loadRequests();
    } catch (error) {
      console.error('Error cancelling request:', error);
      Alert.alert('Error', error.message || 'Failed to cancel request');
    } finally {
      setRefreshing(false);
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
              <Text style={styles.modalEmoji}>📬</Text>
              <Text style={styles.modalTitle}>Friend Requests</Text>
              <Text style={styles.modalSubtitle}>Manage your pending connections</Text>
              
              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#255938" />
                  <Text style={styles.loadingText}>Loading requests...</Text>
                </View>
              ) : (
                <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                  {/* RECEIVED REQUESTS */}
                  <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                      <Text style={styles.sectionTitle}>Received</Text>
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>{receivedRequests.length}</Text>
                      </View>
                    </View>
                    
                    {receivedRequests.length > 0 ? (
                      receivedRequests.map((request) => (
                        <RequestItem
                          key={request.id}
                          username={request.senderUsername}
                          photoURL={request.senderPhotoURL}
                          type="received"
                          onAccept={() => handleAccept(request.senderId)}
                          onDecline={() => handleDecline(request.senderId)}
                          disabled={refreshing}
                        />
                      ))
                    ) : (
                      <View style={styles.emptyState}>
                        <Text style={styles.emptyEmoji}>🌱</Text>
                        <Text style={styles.emptyText}>No pending requests</Text>
                      </View>
                    )}
                  </View>

                  {/* SENT REQUESTS */}
                  <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                      <Text style={styles.sectionTitle}>Sent</Text>
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>{sentRequests.length}</Text>
                      </View>
                    </View>
                    
                    {sentRequests.length > 0 ? (
                      sentRequests.map((request) => (
                        <RequestItem
                          key={request.id}
                          username={request.recipientUsername}
                          photoURL={request.recipientPhotoURL}
                          type="sent"
                          onCancel={() => handleCancel(request.recipientId)}
                          disabled={refreshing}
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
              )}

              <TouchableOpacity onPress={onClose} disabled={refreshing}>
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

export default PendingRequestsModal;