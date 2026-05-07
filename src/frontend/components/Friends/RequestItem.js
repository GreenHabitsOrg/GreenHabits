import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import styles from './Styles/RequestItemStyles';

const RequestItem = ({ username, photoURL, type, onAccept, onDecline, onCancel, disabled }) => (
  <View style={styles.requestItem}>
    <View style={styles.avatarRing}>
      {photoURL ? (
        <Image source={{ uri: photoURL }} style={styles.avatar} />
      ) : (
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarText}>{username.charAt(0).toUpperCase()}</Text>
        </View>
      )}
    </View>
    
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
            style={[styles.acceptButton, disabled && styles.acceptButtonDisabled]}
            onPress={onAccept}
            disabled={disabled}
          >
            <Text style={styles.acceptButtonText}>✓</Text>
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