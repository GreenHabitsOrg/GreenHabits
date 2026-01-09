import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from './colors';

const RequestItem = ({ username, type, onAccept, onDecline, onCancel }) => (
  <View style={styles.requestItem}>
    <View style={styles.avatarContainer}>
      <View style={styles.avatarPlaceholder}>
        <Text style={styles.avatarText}>{username.charAt(0).toUpperCase()}</Text>
      </View>
    </View>
    <View style={styles.requestInfo}>
      <Text style={styles.username}>{username}</Text>
      <Text style={styles.requestType}>
        {type === 'received' ? 'Wants to be your friend' : 'Request sent'}
      </Text>
    </View>
    <View style={styles.actionButtons}>
      {type === 'received' ? (
        <>
          <TouchableOpacity 
            style={[styles.actionButton, styles.acceptButton]} 
            onPress={() => onAccept(username)}
          >
            <Text style={styles.acceptButtonText}>Accept</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.declineButton]} 
            onPress={() => onDecline(username)}
          >
            <Text style={styles.declineButtonText}>Decline</Text>
          </TouchableOpacity>
        </>
      ) : (
        <TouchableOpacity 
          style={[styles.actionButton, styles.cancelButton]} 
          onPress={() => onCancel(username)}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      )}
    </View>
  </View>
);

const styles = StyleSheet.create({
  requestItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bigbox,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  avatarContainer: {
    marginRight: 12,
  },
  avatarPlaceholder: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: colors.smallbox,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.darkgreen,
  },
  requestInfo: {
    flex: 1,
  },
  username: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.darkgreen,
    marginBottom: 2,
  },
  requestType: {
    fontSize: 12,
    color: colors.earth,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 6,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  acceptButton: {
    backgroundColor: colors.darkgreen,
  },
  acceptButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  declineButton: {
    backgroundColor: colors.beige,
    borderWidth: 1,
    borderColor: colors.earth,
  },
  declineButtonText: {
    color: colors.earth,
    fontWeight: '600',
    fontSize: 13,
  },
  cancelButton: {
    backgroundColor: colors.beige,
    borderWidth: 1,
    borderColor: colors.earth,
  },
  cancelButtonText: {
    color: colors.earth,
    fontWeight: '600',
    fontSize: 13,
  },
});

export default RequestItem;
