import React, { useState, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import SwipeableNavigator from '../navigation/SwipeableNavigator';
import NavBar from '../page_assets/Common/NavBar';

export default function MainScreen() {
  const [currentPage, setCurrentPage] = useState(0); // Track page by index
  const pagerRef = useRef(null);

  // Handle navbar button press
  const handleNavigateToPage = (pageIndex) => {
    if (pagerRef.current) {
      pagerRef.current.setPage(pageIndex);
    }
  };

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
