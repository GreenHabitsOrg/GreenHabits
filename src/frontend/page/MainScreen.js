import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import SwipeableNavigator from '../navigation/SwipeableNavigator';
import NavBar from '../components/Common/NavBar';
import styles from '../components/Common/Styles/MainScreenStyles';

export default function MainScreen() {
  const [currentPage, setCurrentPage] = useState(0); // Track page by index
  const pagerRef = useRef(null);
  const navigation = useNavigation();
  const route = useRoute();

  // Handle navbar button press
  const handleNavigateToPage = (pageIndex) => {
    if (pagerRef.current && typeof pagerRef.current.setPage === 'function') {
      pagerRef.current.setPage(pageIndex);
      return;
    }

    setCurrentPage(pageIndex);
  };

  useEffect(() => {
    const targetPage = route.params?.targetPage;

    if (typeof targetPage === 'number') {
      if (pagerRef.current && typeof pagerRef.current.setPage === 'function') {
        pagerRef.current.setPage(targetPage);
      }
      setCurrentPage(targetPage);
      navigation.setParams({ targetPage: undefined });
    }
  }, [navigation, route.params?.targetPage]);

  return (
    <View style={styles.container}>
      <SwipeableNavigator 
        pagerRef={pagerRef} 
        currentPage={currentPage}
        onPageChange={setCurrentPage}
      />
      <NavBar 
        currentPage={currentPage} 
        onNavigate={handleNavigateToPage}
      />
    </View>
  );
}
