import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const PAGES = [
  { name: 'Home', icon: 'home-outline' },
  { name: 'Friends', icon: 'people-outline' },
  { name: 'Tasks', icon: 'checkmark-circle-outline', size: 24 },
  { name: 'Stats', icon: 'stats-chart' },
  { name: 'Profile', icon: 'person-outline' },
];

export default function NavBar({ currentPage = 0, onNavigate }) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const handlePress = (index) => {
    if (onNavigate) {
      onNavigate(index);
    }
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <View style={styles.row}>
        {PAGES.map((page, index) => {
          const isActive = currentPage === index;
          return (
            <TouchableOpacity
              key={page.name}
              style={styles.icon}
              onPress={() => handlePress(index)}
            >
              <View style={[styles.iconCircle, isActive && styles.iconCircleActive]}>
                <Ionicons 
                  name={page.icon} 
                  size={page.size || 22} 
                  color={isActive ? '#fff' : '#6B7A6B'} 
                />
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#E6F0EA',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 10,
    paddingHorizontal: 20,
    zIndex: 100,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 10,
  },
  icon: {
    flex: 1,
    alignItems: 'center',
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  iconCircleActive: {
    backgroundColor: '#255938',
    borderRadius: 24,
    overflow: 'hidden',
  },
});