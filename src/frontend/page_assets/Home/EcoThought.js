import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { quotesService } from '../../../api/Quotes/quotesService';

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

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  card: {
    borderRadius: 20,
    padding: 12,
    minHeight: 50,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  decorativeCircle1: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    top: -30,
    right: -20,
  },
  decorativeCircle2: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(37, 89, 56, 0.08)',
    bottom: 20,
    left: -15,
  },
  decorativeCircle3: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    bottom: -25,
    right: 40,
  },
  decorativeLeaf: {
    position: 'absolute',
    fontSize: 120,
    opacity: 0.08,
    top: '50%',
    left: '50%',
    transform: [{ translateX: -60 }, { translateY: -60 }, { rotate: '-15deg' }],
  },
  topSection: {
    marginBottom: 6,
    zIndex: 1,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#255938',
    marginRight: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#255938',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  quoteSection: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 4,
    zIndex: 1,
  },
  quote: {
    fontSize: 28,
    fontWeight: '700',
    color: '#255938',
    textAlign: 'center',
    lineHeight: 38,
    letterSpacing: 0.5,
  },
  bottomSection: {
    alignItems: 'flex-end',
    marginTop: 6,
    zIndex: 1,
  },
  authorBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(37, 89, 56, 0.2)',
  },
  author: {
    fontSize: 13,
    fontWeight: '700',
    color: '#255938',
    letterSpacing: 0.5,
  },
});

export default EcoThought;