import React, { useState, useEffect } from 'react';
import { View, Text } from 'react-native';
import TaskCard from './TaskCard';
import { GetTasks } from '../../../api/Tasks/GetTasks';
import Splash from '../Common/Splash';
import styles from './Styles/TasksListStyles';

function normalizeFieldValue(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function getTaskValidationValue(task) {
  if (!task || typeof task !== 'object') {
    return '';
  }

  // Support both names during transition: validation (requested) and verification (existing data).
  return task.validation ?? task.verification ?? '';
}

function shouldDisplayInDailyTasks(task) {
  const normalized = normalizeFieldValue(getTaskValidationValue(task));
  return normalized === 'gps & motion' || normalized === 'visual ai (camera)';
}

export default function TasksList({ onTaskCompleted }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const tagged_tasks = (tasks || [])
    .filter((task) => shouldDisplayInDailyTasks(task))
    .map((task) => ({
      ...task,
      taskType: normalizeFieldValue(getTaskValidationValue(task)) === 'gps & motion' ? 'motion' : 'vision',
    }));

  const motionTasks = tagged_tasks.filter((task) => task.taskType === 'motion').slice(0, 2);
  const visualTasks = tagged_tasks.filter((task) => task.taskType === 'vision').slice(0, 3);

  // ── Test task #6 ─────────────────────────────────────────
  // Internal-only: no validation required. Reuses the existing
  // reward/completion workflow (points + CO2 + streak).
  const TEST_TASK_6 = {
    id: 'test_task_6',
    taskType: 'simple',
    category: 'Testing',
    title: 'Daily Check-in',
    description: 'Mark today as an active green day. No proof needed — just confirm you are engaged with your sustainability journey.',
    points: 10,
    co2: '0.1 kg CO₂',
    study: null,
  };

  const display_tasks = [...motionTasks, ...visualTasks, TEST_TASK_6];

  useEffect(() => {
    async function fetchTasks() {
      try {
        setLoading(true);
        const allTasks = await GetTasks();

        console.log('Fetched tasks:', allTasks);
        setTasks(allTasks || []);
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

  if (display_tasks.length === 0) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.emptyText}>No Tasks found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {display_tasks.map((task, index) => (
        <TaskCard
          key={task.id}
          taskId={task.id}
          category={task.category}
          taskType={task.taskType}
          title={task.title}
          description={task.description}
          points={task.points}
          co2={task.co2}
          emoji={task.emoji}
          study={task.study}
          showReward={index !== 4}
          showPointsInDetails={!(index === 0 || index === 1 || index === 4)}
          onTaskCompleted={onTaskCompleted}
        />
      ))}
    </View>
  );
}
