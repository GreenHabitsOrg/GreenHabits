import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const Leaderboard = () => {
  const users = [
    { name: 'Jane Dop', tasks: '142 tasks', points: '1500', color: '#ffd700' },
    { name: 'Jane Moe', tasks: '120 tasks', points: '1100', color: '#d3d3d3' },
    { name: 'Pane Doe', tasks: '100 tasks', points: '1000', color: '#ffb38a' },
    { name: 'Jave Doe', tasks: '42 tasks', points: '600', color: 'transparent' },
  ];

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Monthly Leaderboard</Text>
      
      <View style={styles.prizesRow}>
        <Text style={styles.prizesLabel}>EcoPoint Prizes:</Text>
        <View style={[styles.prizeBadge, {backgroundColor: '#ffd700'}]}><Text style={styles.prizeText}>First</Text></View>
        <View style={[styles.prizeBadge, {backgroundColor: '#d3d3d3'}]}><Text style={styles.prizeText}>Second</Text></View>
        <View style={[styles.prizeBadge, {backgroundColor: '#ffb38a'}]}><Text style={styles.prizeText}>Third</Text></View>
      </View>

      <View style={styles.listContainer}>
        {users.map((user, index) => (
          <View key={index} style={styles.userRow}>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userTasks}>{user.tasks}</Text>
            <View style={[styles.pointsBadge, user.color !== 'transparent' ? { backgroundColor: user.color } : null]}>
              <Text style={styles.pointsText}>{user.points} EcoPoints</Text>
            </View>
          </View>
        ))}
      </View>

      <Text style={styles.footerText}>You are on the 21st position</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#E9DCC3', // <--- Culoarea "Beige"
    marginHorizontal: 20,
    marginTop: 28,
    marginBottom: 28,
    borderRadius: 20,
    padding: 20,
    opacity: 0.5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#B39283', // <--- Culoarea "Earth" pentru titlu
    marginBottom: 10,
    textAlign: 'center',
  },
  prizesRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  prizesLabel: {
    color: '#8c6b5d', // O nuanță derivată din Earth
    marginRight: 10,
    fontWeight: '600',
  },
  prizeBadge: {
    paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5, marginHorizontal: 3,
  },
  prizeText: { fontSize: 12, fontWeight: 'bold', color: '#333' },
  listContainer: {
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 15, padding: 10,
  },
  userRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  userName: { fontWeight: 'bold', color: '#255938', width: '25%' },
  userTasks: { color: '#555', width: '25%', fontSize: 12 },
  pointsBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  pointsText: { fontSize: 12, fontWeight: 'bold', color: '#333' },
  footerText: {
    textAlign: 'center', marginTop: 15,
    color: '#255938', // DarkGreen
    fontWeight: 'bold', fontSize: 16,
  }
});

export default Leaderboard;