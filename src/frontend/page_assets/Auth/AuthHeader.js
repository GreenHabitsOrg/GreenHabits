import { View, Text, Image, StyleSheet } from "react-native";

export default function AuthHeader({ isLoginMode }) {
  return (
    <View style={styles.headerSection}>
      {/* Background decorative shapes */}
      <View style={styles.wave1} />
      <View style={styles.wave2} />
      <View style={styles.dotPattern1} />
      <View style={styles.dotPattern2} />
      <View style={styles.dotPattern3} />
      
      {/* Logo section with creative layout */}
      <View style={styles.logoSection}>
        {/* Large logo - no card, just the image */}
        <Image
          source={require("./logo2.png")}
          resizeMode="contain"
          style={styles.logo}
        />
        
        {/* Decorative underline */}
        <View style={styles.underlineContainer}>
          <View style={styles.underline1} />
          <View style={styles.underlineDot} />
          <View style={styles.underline2} />
        </View>
      </View>
      
      {/* Welcome message with badge */}
      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeText}>
          {isLoginMode ? "👋 Welcome back" : "🌟 Start your journey"}
        </Text>
        
        <Text style={styles.subtitle}>
          {isLoginMode 
            ? "Continue making the planet greener" 
            : "Join thousands making a difference"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerSection: {
    position: 'relative',
    alignItems: 'center',
    marginBottom: 28,
    paddingTop: 20,
    paddingBottom: 10,
  },
  // Background waves
  wave1: {
    position: 'absolute',
    top: -30,
    left: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#C5D9D0',
    opacity: 0.2,
    transform: [{ scaleX: 1.5 }],
  },
  wave2: {
    position: 'absolute',
    bottom: -40,
    right: -60,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#E9DCC3',
    opacity: 0.25,
    transform: [{ scaleX: 1.4 }],
  },
  // Dot patterns
  dotPattern1: {
    position: 'absolute',
    top: 30,
    right: 20,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#255938',
    opacity: 0.2,
  },
  dotPattern2: {
    position: 'absolute',
    top: 50,
    right: 40,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#255938',
    opacity: 0.15,
  },
  dotPattern3: {
    position: 'absolute',
    bottom: 40,
    left: 30,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#E9DCC3',
    opacity: 0.3,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logo: {
    width: 320,
    height: 115,
    marginBottom: 12,
  },
  underlineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  underline1: {
    width: 50,
    height: 3,
    backgroundColor: '#255938',
    borderRadius: 1.5,
  },
  underlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#C5D9D0',
  },
  underline2: {
    width: 50,
    height: 3,
    backgroundColor: '#E9DCC3',
    borderRadius: 1.5,
  },
  welcomeSection: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#255938',
    marginBottom: 10,
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7A6B',
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '500',
  },
});
