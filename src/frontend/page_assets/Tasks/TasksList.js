import React from 'react';
import { View, StyleSheet } from 'react-native';
import TaskCard from './TaskCard';

const tasksData = [
  {
    id: 1,
    category: 'Daily Eco Task:',
    title: 'title 1',
    description: 'description 1',
    points: 'X',
    emoji: '🪙',
  },
  {
    id: 2,
    category: 'Sustainable Living:',
    title: 'title 1',
    description: 'description 1',
    points: 'X',
    emoji: '🪙',
  },
  {
    id: 3,
    category: 'Energy Saving:',
    title: 'title 1',
    description: 'description 1',
    points: 'X',
    emoji: '🪙',
  },
  {
    id: 4,
    category: 'Nature Mindfulness:',
    title: 'title 1',
    description: 'description 1',
    points: 'X',
    emoji: '🪙',
  },
  {
    id: 5,
    category: 'Digital Sustainability:',
    title: 'title 1',
    description: 'description 1',
    points: 'X',
    emoji: '🪙',
  },
];

export default function TasksList() {
  return (
    <View style={styles.container}>
      {tasksData.map((task) => (
        <TaskCard
          key={task.id}
          category={task.category}
          title={task.title}
          description={task.description}
          points={task.points}
          emoji={task.emoji}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
});
