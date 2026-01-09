import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from './colors';

const FriendsListHeader = ({ onAddFriend, onShowRequests }) => (
  <View style={styles.headerRow}>
    <Text style={styles.sectionTitle}>Your Friends</Text>
    <View style={styles.buttonGroup}>
      <TouchableOpacity style={styles.addButton} onPress={onAddFriend}>
        <Text style={styles.addButtonText}>Add friend</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.pendingButton} onPress={onShowRequests}>
        <Text style={styles.pendingButtonText}>Requests</Text>
      </TouchableOpacity>
    </View>
  </View>
);

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.darkgreen,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  addButton: {
    backgroundColor: colors.darkgreen,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  pendingButton: {
    backgroundColor: colors.darkgreen,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 10,
  },
  pendingButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});

export default FriendsListHeader;
