import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import TaskCard from './TaskCard';
import { GetDailyTasks } from '../../../api/Tasks/GetTasks';
import Splash from '../Common/Splash';

export default function TasksList({ onTaskCompleted }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchTasks() {
      try {
        setLoading(true);
        const dailyTasks = await GetDailyTasks(1000); // ✅ Folosim funcția nouă cu 1000 maxPoints
        console.log('Fetched tasks:', dailyTasks);
        console.log('First task study field:', dailyTasks[0]?.study);
        setTasks(dailyTasks);
      } catch (error) {
        setError("Failed to load tasks.");
        console.error("Error loading tasks:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchTasks();
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Splash />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (tasks.length === 0) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.emptyText}>No tasks available for today.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          taskId={task.id}
          category={task.category}
          title={task.title}
          description={task.description}
          points={task.points}
          co2={task.co2}
          emoji={task.emoji}
          study={task.study}
          onTaskCompleted={onTaskCompleted}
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
  centerContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  errorText: {
    fontSize: 16,
    color: '#D32F2F',
    fontWeight: '600',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#255938',
    fontWeight: '600',
  },
});
