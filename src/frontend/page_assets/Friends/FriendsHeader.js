import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from './colors';

const FriendsHeader = () => {
  return (
    <View style={styles.headerContainer}>
      <View style={styles.logoRow}>
        <Text style={styles.logoText}>Friends</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: colors.darkgreen,
    paddingTop: 50,
    paddingBottom: 25,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  logoText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
});

export default FriendsHeader;
