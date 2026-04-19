import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import styles from './Styles/RequestItemStyles';

const RequestItem = ({ username, photoURL, type, onAccept, onDecline, onCancel, disabled }) => (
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
          <TouchableOpacity 
            onPress={onAccept}
            disabled={disabled}
          >
            <LinearGradient
              colors={disabled ? ['#C5D9D0', '#DDE6DE'] : ['#2d7a52', '#255938']}
              style={styles.acceptButton}
            >
              <Text style={styles.acceptButtonText}>✓</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.declineButton, disabled && styles.disabledButton]} 
            onPress={onDecline}
            disabled={disabled}
          >
            <Text style={styles.declineButtonText}>✕</Text>
          </TouchableOpacity>
        </>
      ) : (
        <TouchableOpacity 
          style={[styles.cancelButton, disabled && styles.disabledButton]} 
          onPress={onCancel}
          disabled={disabled}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      )}
    </View>
  </View>
);

export default RequestItem;