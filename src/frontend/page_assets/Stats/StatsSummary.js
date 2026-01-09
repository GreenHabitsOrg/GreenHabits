import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const StatsSummary = ({ total = '0.00' }) => {
  return (
    <View style={styles.summaryBox}>
      <Text style={styles.summarySmall}>Total CO₂ saved</Text>
      <Text style={styles.summaryLarge}>{total} <Text style={{fontSize: 20}}>kg</Text></Text>
      <Text style={styles.summarySmall}>through your sustainable actions!</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  summaryBox: { marginTop: 14, backgroundColor: '#CBB0A3', borderRadius: 12, padding: 16, alignItems: 'center' },
  summarySmall: { color: '#F5F2F0', fontSize: 14 },
  summaryLarge: { fontSize: 42, color: '#FFF', fontWeight: '800', marginVertical: 4 },
});

export default StatsSummary;