import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from './colors';

const RequestItem = ({ username, type, onAccept, onDecline, onCancel }) => (
  <View style={styles.requestItem}>
    <LinearGradient
      colors={['#C5D9D0', '#DDE6DE']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.avatarGradient}
    >
      <View style={styles.avatarPlaceholder}>
        <Text style={styles.avatarText}>{username.charAt(0).toUpperCase()}</Text>
      </View>
    </LinearGradient>
    
    <View style={styles.requestInfo}>
      <Text style={styles.username}>{username}</Text>
      <Text style={styles.requestType}>
        {type === 'received' ? 'Wants to connect' : 'Pending'}
      </Text>
    </View>
    
    <View style={styles.actionButtons}>
      {type === 'received' ? (
        <>
          <TouchableOpacity onPress={() => onAccept(username)}>
            <LinearGradient
              colors={['#2d7a52', '#255938']}
              style={styles.acceptButton}
            >
              <Text style={styles.acceptButtonText}>✓</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.declineButton} 
            onPress={() => onDecline(username)}
          >
            <Text style={styles.declineButtonText}>✕</Text>
          </TouchableOpacity>
        </>
      ) : (
        <TouchableOpacity 
          style={styles.cancelButton} 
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
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(197, 217, 208, 0.5)',
  },
  avatarGradient: {
    borderRadius: 22.5,
    padding: 2,
    marginRight: 12,
  },
  avatarPlaceholder: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.darkgreen,
  },
  requestInfo: {
    flex: 1,
  },
  username: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.darkgreen,
    marginBottom: 3,
  },
  requestType: {
    fontSize: 12,
    color: colors.earth,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.darkgreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  acceptButtonText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 18,
  },
  declineButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderWidth: 2,
    borderColor: colors.earth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineButtonText: {
    color: colors.earth,
    fontWeight: '800',
    fontSize: 18,
  },
  cancelButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderWidth: 1.5,
    borderColor: colors.earth,
  },
  cancelButtonText: {
    color: colors.earth,
    fontWeight: '700',
    fontSize: 13,
  },
});

export default RequestItem;
