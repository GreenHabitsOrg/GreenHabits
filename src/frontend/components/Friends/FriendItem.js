import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import styles from './Styles/FriendItemStyles';

const FriendItem = ({ friendId, username, photoURL, tasks, co2, streak, onRemove }) => {
  
  const handleRemove = () => {
    Alert.alert(
      'Remove Friend',
      `Are you sure you want to remove ${username} from your friends?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: () => {
            if (onRemove) {
              onRemove(friendId);
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.friendItem}>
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
      
      <View style={styles.friendInfo}>
        <Text style={styles.username}>{username}</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBadge}>
            <Text style={styles.statIcon}>✓</Text>
            <Text style={styles.statText}>{tasks}</Text>
          </View>
          <View style={styles.statBadge}>
            <Text style={styles.statIcon}>🌍</Text>
            <Text style={styles.statText}>{co2}</Text>
          </View>
          <View style={styles.statBadge}>
            <Text style={styles.statIcon}>🔥</Text>
            <Text style={styles.statText}>{streak}d</Text>
          </View>
        </View>
      </View>

      {/* Remove Button */}
      <TouchableOpacity 
        style={styles.removeButton}
        onPress={handleRemove}
      >
        <Text style={styles.removeIcon}>×</Text>
      </TouchableOpacity>
    </View>
  );
};

export default FriendItem;