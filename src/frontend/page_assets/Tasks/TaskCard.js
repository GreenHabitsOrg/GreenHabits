import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import TaskInfoModal from './TaskInfoModal';

export default function TaskCard({ category, title, description, points, emoji }) {
  const [showInfo, setShowInfo] = useState(false);

  return (
    <>
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Text style={styles.category}>{category} </Text>
            <Text style={styles.title}>{title}</Text>
          </View>
          <View style={styles.badgeContainer}>
            <Text style={styles.points}>X {emoji}</Text>
          </View>
        </View>
        
        <Text style={styles.description}>{description}</Text>
        
        <View style={styles.footer}>
          <Pressable 
            style={styles.infoButton}
            onPress={() => setShowInfo(true)}
          >
            <Text style={styles.infoText}>?</Text>
          </Pressable>
          
          <Pressable style={styles.validateButton}>
            <Text style={styles.validateText}>Validate</Text>
          </Pressable>
        </View>
      </View>

      <TaskInfoModal 
        visible={showInfo}
        onClose={() => setShowInfo(false)}
        title={title}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#C5D9D0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    flexWrap: 'wrap',
  },
  category: {
    fontSize: 14,
    fontWeight: '700',
    color: '#255938',
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  points: {
    fontSize: 14,
    fontWeight: '600',
    color: '#255938',
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    color: '#255938',
    marginBottom: 4,
  },
  description: {
    fontSize: 12,
    color: '#255938',
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
  },
  validateButton: {
    backgroundColor: '#255938',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  validateText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  infoButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#255938',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
