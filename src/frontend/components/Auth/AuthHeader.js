import { View, Text, Image } from "react-native";
import styles from "./Styles/AuthHeaderStyles";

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
