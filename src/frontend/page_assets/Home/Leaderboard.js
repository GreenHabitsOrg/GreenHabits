import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';

const Leaderboard = () => {
  const navigation = useNavigation();
  
  const users = [
    { name: 'Jane Dop', tasks: 142, points: 1500, medal: '🥇', gradient: ['#FFD700', '#FFA500'] },
    { name: 'Jane Moe', tasks: 120, points: 1100, medal: '🥈', gradient: ['#C0C0C0', '#A8A8A8'] },
    { name: 'Pane Doe', tasks: 100, points: 1000, medal: '🥉', gradient: ['#CD7F32', '#B87333'] },
    { name: 'Jave Doe', tasks: 42, points: 600, medal: '4', gradient: ['#E0E0E0', '#BDBDBD'] },
  ];

  return (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => navigation.navigate('Friends')}
      activeOpacity={0.8}
    >
      <View style={styles.headerRow}>
        <Text style={styles.icon}>🏆</Text>
        <Text style={styles.title}>Top Eco Warriors</Text>
      </View>

      <View style={styles.listContainer}>
        {users.map((user, index) => (
          <View key={index} style={[styles.userRow, index < users.length - 1 && styles.borderBottom]}>
            <View style={styles.leftSection}>
              <LinearGradient
                colors={user.gradient}
                style={styles.medalBadge}
              >
                <Text style={styles.medalText}>{user.medal}</Text>
              </LinearGradient>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.userTasks}>{user.tasks} tasks</Text>
              </View>
            </View>
            <View style={styles.pointsBadge}>
              <Text style={styles.pointsNumber}>{user.points}</Text>
              <Text style={styles.pointsLabel}>pts</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.yourRankSection}>
        <Text style={styles.rankIcon}>👤</Text>
        <Text style={styles.footerText}>You're ranked #21</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginBottom: 100,
    paddingVertical: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 28,
    marginRight: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#255938',
  },
  listContainer: {
    backgroundColor: '#DDE6DE',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  borderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(37, 89, 56, 0.1)',
    marginBottom: 8,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  medalBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  medalText: {
    fontSize: 20,
    fontWeight: '700',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontWeight: '700',
    color: '#255938',
    fontSize: 16,
    marginBottom: 2,
  },
  userTasks: {
    color: '#b39283',
    fontSize: 13,
    fontWeight: '500',
  },
  pointsBadge: {
    alignItems: 'flex-end',
  },
  pointsNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: '#255938',
  },
  pointsLabel: {
    fontSize: 12,
    color: '#b39283',
    fontWeight: '600',
    marginTop: -2,
  },
  yourRankSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#C5D9D0',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 8,
  },
  rankIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  footerText: {
    color: '#255938',
    fontWeight: '700',
    fontSize: 16,
  },
});

export default Leaderboard;