import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../../firebase_config/firebase';

export const quotesService = {
  // Preia toate citatele din Firebase
  async getAllQuotes() {
    try {
      console.log('Attempting to fetch quotes from Firebase...');
      const quotesRef = collection(db, 'ecoFriendlyQuotes');
      console.log('Collection reference created');
      
      const querySnapshot = await getDocs(quotesRef);
      console.log('Query snapshot received, empty?', querySnapshot.empty);
      console.log('Query snapshot size:', querySnapshot.size);
      
      const quotes = [];
      querySnapshot.forEach((doc) => {
        console.log('Processing document:', doc.id);
        const data = doc.data();
        console.log('Document data:', data);
        quotes.push({
          id: doc.id,
          author: data.author || 'Unknown',
          quote: data.quote || ''
        });
      });
      
      console.log('Loaded quotes:', quotes.length);
      if (quotes.length > 0) {
        console.log('First quote:', quotes[0]);
      }
      
      return quotes;
    } catch (error) {
      console.error('Error fetching quotes - Full error:', error);
      console.error('Error message:', error.message);
      console.error('Error code:', error.code);
      throw error;
    }
  },

  // Calculează index-ul citatului pe baza datei curente
  // Se schimbă zilnic la ora 12:00
  getDailyQuoteIndex(totalQuotes) {
    if (totalQuotes === 0) return 0;
    
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const currentDay = now.getDate();
    
    // Dacă e înainte de 12:00, folosește ziua anterioară
    const hour = now.getHours();
    let referenceDate;
    
    if (hour < 12) {
      // Înainte de 12:00, folosește ziua anterioară
      referenceDate = new Date(currentYear, currentMonth, currentDay - 1, 12, 0, 0);
    } else {
      // După 12:00, folosește ziua curentă
      referenceDate = new Date(currentYear, currentMonth, currentDay, 12, 0, 0);
    }
    
    // Calculează numărul de zile de la o dată de referință (1 ianuarie 2025)
    const startDate = new Date(2025, 0, 1, 12, 0, 0);
    const daysDifference = Math.floor((referenceDate - startDate) / (1000 * 60 * 60 * 24));
    
    // Returnează index-ul (ciclează prin toate citatele)
    return daysDifference % totalQuotes;
  },

  // Preia citatul zilei
  async getDailyQuote() {
    try {
      const quotes = await this.getAllQuotes();
      
      console.log('Total quotes fetched:', quotes.length);
      
      if (quotes.length === 0) {
        console.log('No quotes found in database');
        return {
          author: 'Unknown',
          quote: 'Every day is a new opportunity to make a difference.'
        };
      }
      
      const index = this.getDailyQuoteIndex(quotes.length);
      console.log('Selected quote index:', index);
      console.log('Selected quote:', quotes[index]);
      
      return quotes[index];
    } catch (error) {
      console.error('Error getting daily quote:', error);
      return {
        author: 'Unknown',
        quote: 'Every day is a new opportunity to make a difference.'
      };
    }
  }
};
