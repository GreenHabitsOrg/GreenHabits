import React from 'react';
import { View, TouchableOpacity, Animated, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export default function NavBar({ scrollY }) {
  const navigation = useNavigation();

  const translateY = scrollY
    ? scrollY.interpolate({
        inputRange: [0, 60],
        outputRange: [0, 70],
        extrapolate: 'clamp',
      })
    : new Animated.Value(0);

  const state = navigation.getState?.() || {};
  const currentRouteName = state.routes && typeof state.index === 'number' ? state.routes[state.index]?.name : null;
  const isActive = (name) => currentRouteName === name;

  return (
    <Animated.View style={[styles.container, { transform: [{ translateY }] }]}>
      <View style={styles.row}>
        <TouchableOpacity
          style={styles.icon}
          onPress={() => {
            const names = navigation.getState()?.routeNames || [];
            if (names.includes('Home')) navigation.navigate('Home');
          }}
        >
          <View style={[styles.iconCircle, isActive('Home') && styles.iconCircleActive]}>
            <Ionicons name="home-outline" size={22} color={isActive('Home') ? '#fff' : '#6B7A6B'} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.icon}
          onPress={() => {
            const names = navigation.getState()?.routeNames || [];
            if (names.includes('Friends')) navigation.navigate('Friends');
          }}
        >
          <View style={[styles.iconCircle, isActive('Friends') && styles.iconCircleActive]}>
            <Ionicons name="people-outline" size={22} color={isActive('Friends') ? '#fff' : '#6B7A6B'} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.icon}
          onPress={() => {
            const names = navigation.getState()?.routeNames || [];
            if (names.includes('Tasks')) navigation.navigate('Tasks');
          }}
        >
          <View style={[styles.iconCircle, isActive('Tasks') && styles.iconCircleActive]}>
            <Ionicons name="checkmark-circle-outline" size={24} color={isActive('Tasks') ? '#fff' : '#6B7A6B'} />
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.icon}
          onPress={() => {
            const names = navigation.getState()?.routeNames || [];
            if (names.includes('Stats')) navigation.navigate('Stats');
          }}
        >
          <View style={[styles.iconCircle, isActive('Stats') && styles.iconCircleActive]}>
            <Ionicons name="stats-chart" size={22} color={isActive('Stats') ? '#fff' : '#6B7A6B'} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.icon}
          onPress={() => {
            const names = navigation.getState()?.routeNames || [];
            if (names.includes('Profile')) navigation.navigate('Profile');
          }}
        >
          <View style={[styles.iconCircle, isActive('Profile') && styles.iconCircleActive]}>
            <Ionicons name="person-outline" size={22} color={isActive('Profile') ? '#fff' : '#6B7A6B'} />
          </View>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 70,
    backgroundColor: '#E6F0EA',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    justifyContent: 'center',
    paddingHorizontal: 20,
    zIndex: 100,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  icon: {
    flex: 1,
    alignItems: 'center',
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircleActive: {
    backgroundColor: '#255938',
  },
});