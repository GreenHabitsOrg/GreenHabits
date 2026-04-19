import React from 'react';
import { View, Text } from 'react-native';
import styles from './Styles/FriendsHeaderStyles';

const FriendsHeader = () => {
  return (
    <View style={styles.headerContainer}>
      <View style={styles.logoRow}>
        <Text style={styles.logoText}>Friends</Text>
      </View>
    </View>
  );
};

export default FriendsHeader;
