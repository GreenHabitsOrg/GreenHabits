import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { quotesService } from '../../../api/Quotes/quotesService';
import styles from './Styles/EcoThoughtStyles';

const EcoThought = ({ containerImage = null }) => {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDailyQuote = async () => {
      try {
        const dailyQuote = await quotesService.getDailyQuote();
        console.log('Daily quote received in component:', dailyQuote);
        setQuote(dailyQuote);
      } catch (error) {
        console.error('Error loading daily quote:', error);
        setQuote({
          author: 'Unknown',
          quote: 'Every day is a new opportunity to make a difference.'
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDailyQuote();

    // Verifică la fiecare minut dacă a trecut de ora 12:00 pentru a schimba citatul
    const checkTimeInterval = setInterval(() => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      
      // Dacă e exact 12:00, reîncarcă citatul
      if (hours === 12 && minutes === 0) {
        fetchDailyQuote();
      }
    }, 60000); // Verifică la fiecare minut

    return () => clearInterval(checkTimeInterval);
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.card}>
          <ActivityIndicator size="large" color="#255938" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#DDE6DE', '#C5D9D0']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        {/* Decorative Elements */}
        <View style={styles.decorativeCircle1} />
        <View style={styles.decorativeCircle2} />
        <View style={styles.decorativeCircle3} />
        <Text style={styles.decorativeLeaf}>🌿</Text>
        
        <View style={styles.topSection}>
          <View style={styles.labelContainer}>
            <View style={styles.dot} />
            <Text style={styles.label}>Daily Quote</Text>
          </View>
        </View>
        
        <View style={styles.quoteSection}>
          <Text style={styles.quote}>
            {quote?.quote || 'Loading...'}
          </Text>
        </View>
        
        <View style={styles.bottomSection}>
          <View style={styles.authorBadge}>
            <Text style={styles.author}>{quote?.author || 'Unknown'}</Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
};

export default EcoThought;