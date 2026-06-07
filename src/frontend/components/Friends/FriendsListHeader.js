import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import styles from './Styles/FriendsListHeaderStyles';

const FriendsListHeader = ({ onAddFriend, onShowRequests, pendingRequestsCount = 0 }) => {
  const badgeLabel = pendingRequestsCount >= 10 ? '+' : String(pendingRequestsCount);

  return (
    <View style={styles.headerRow}>
      <View style={styles.sectionTitleWrap}>
        <Text style={styles.sectionTitle}>ALL FRIENDS</Text>
        <View style={styles.sectionTitleUnderline} />
      </View>
      <View style={styles.buttonGroup}>
        <TouchableOpacity onPress={onAddFriend}>
          <LinearGradient
            colors={['#2d7a52', '#255938']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.addButton}
          >
            <Text style={styles.addButtonText}>+ Add</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity onPress={onShowRequests}>
          <View style={styles.requestsButtonWrapper}>
            {pendingRequestsCount > 0 && (
              <View style={styles.requestsNotificationDot}>
                <Text style={styles.requestsNotificationText}>{badgeLabel}</Text>
              </View>
            )}
            <View style={styles.requestsButton}>
              <Text style={styles.requestsButtonText}>Requests</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default FriendsListHeader;
