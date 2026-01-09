import React from 'react';
import { View, Text, StyleSheet, ImageBackground } from 'react-native';

const redLeafsImg = require('./assets_stats/red_leafs.png'); 

const StatsActions = ({ actions = [] }) => {
  return (
    <ImageBackground 
      source={redLeafsImg} 
      style={styles.actionsBlock}     
      imageStyle={{ opacity: 0.3 }}     
      resizeMode="cover"
    >
      <Text style={styles.blockTitle}>Logged Actions</Text>
      
      {actions.length === 0 ? (
          <Text style={{color: '#6B8F76', fontStyle:'italic'}}>No actions recorded for this period.</Text>
      ) : (
          actions.map((a, i)=> (
            <View key={i} style={styles.actionRow}>
              <Text style={styles.actionLabel}>{a.label} <Text style={{fontWeight:'bold'}}>x{a.times}</Text></Text>
              <Text style={styles.actionCO2}>{a.co2}</Text>
            </View>
          ))
      )}
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  actionsBlock: { 
    marginTop: 0, 
    padding: 10, 
    borderRadius: 12, 
    overflow: 'hidden' 
  },
  blockTitle: { 
    fontWeight: '700', 
    color: '#255938', 
    marginBottom: 12, 
    fontSize: 16 
  },
  actionRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 8, 
    borderBottomWidth: 1, 
    borderBottomColor: 'rgba(37, 89, 56, 0.1)', // Am facut linia putin mai vizibila pe fundalul nou
    paddingBottom: 4 
  },
  actionLabel: { 
    color: '#255938', 
    flex: 1 
  },
  actionCO2: { 
    color: '#8C6B5D', 
    fontWeight: '600' 
  },
});

export default StatsActions;