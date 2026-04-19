import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import styles, { getContainerPaddingStyle } from './Styles/NavBarStyles';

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
    <View style={[styles.container, getContainerPaddingStyle(insets.bottom)]}>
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
