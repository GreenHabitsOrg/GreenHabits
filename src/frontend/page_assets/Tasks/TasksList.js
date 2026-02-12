import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, ActivityIndicator } from 'react-native';
import TaskCard from './TaskCard';
import { GetTasks } from '../../../api/Tasks/GetTasks';
import Splash from '../Common/Splash';

export default function TasksList() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchTasks() {
      try {
        setLoading(true); 
        const callGetTasks = await GetTasks();
        setTasks(callGetTasks);
      } catch (error) {
        setError("Failed to load tasks.");
        console.error("Error loading tasks: ", error);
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
        <Text style={styles.emptyText}>No tasks available.</Text>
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
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#255938',
    fontWeight: '600',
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
