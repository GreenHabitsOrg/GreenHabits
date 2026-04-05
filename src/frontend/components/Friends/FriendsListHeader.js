import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from './colors';

const FriendsListHeader = ({ onAddFriend, onShowRequests }) => (
  <View style={styles.headerRow}>
    <Text style={styles.sectionTitle}>All Friends</Text>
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
        <View style={styles.requestsButton}>
          <Text style={styles.requestsButtonText}>Requests</Text>
        </View>
      </TouchableOpacity>
    </View>
  </View>
);

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.darkgreen,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 10,
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: colors.darkgreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  requestsButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.darkgreen,
  },
  requestsButtonText: {
    color: colors.darkgreen,
    fontWeight: '700',
    fontSize: 14,
  },
});

export default FriendsListHeader;
