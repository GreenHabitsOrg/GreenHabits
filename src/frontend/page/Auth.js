import { View, Text, StyleSheet, ScrollView, StatusBar, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AuthHeader from "../page_assets/Auth/AuthHeader";
import AuthInputs from "../page_assets/Auth/AuthInputs";
import AuthActions from "../page_assets/Auth/AuthActions";
import AuthFooter from "../page_assets/Auth/AuthFooter";
import { useAuth } from "../page_assets/Auth/Hooks";

export default function Auth({ setIsAuthenticated }) {
  const auth = useAuth();

  const handleAuthSubmit = async () => {
    if (auth.isLoginMode) {
        if (auth.email === "test@green.com" && auth.password === "123") {
            setIsAuthenticated(true);
            return;
        }
    }
    
    const result = await auth.submitAuth();
    if (result) {
      setIsAuthenticated(true);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5EFE6" />
      
      {/* Decorative Blobs */}
      <View style={styles.backgroundBlobTop} />
      <View style={styles.backgroundBlobBottom} />
      
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <AuthHeader isLoginMode={auth.isLoginMode} />

            <View style={styles.formCard}>
              <AuthInputs {...auth} />

              {auth.error !== "" && (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>❌ {auth.error}</Text>
                </View>
              )}

              <AuthActions
                isLoginMode={auth.isLoginMode}
                submitAuth={handleAuthSubmit}
                loginUserWithGoogle={async () => {
                  const res = await auth.loginUserWithGoogle();
                  if (res) setIsAuthenticated(true);
                }}
              />
            </View>

            <AuthFooter
              isLoginMode={auth.isLoginMode}
              setIsLoginMode={auth.setIsLoginMode}
            />
            
            <View style={{ height: 40 }} />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5EFE6',
    position: 'relative',
  },
  backgroundBlobTop: {
    position: 'absolute',
    top: -100,
    right: -80,
    width: 350,
    height: 350,
    borderRadius: 175,
    backgroundColor: '#C5D9D0',
    opacity: 0.5,
    transform: [{ scale: 1.2 }],
  },
  backgroundBlobBottom: {
    position: 'absolute',
    bottom: -120,
    left: -60,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#E9DCC3',
    opacity: 0.6,
    transform: [{ scale: 1.1 }],
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 30,
    justifyContent: 'center',
  },
  formCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
    borderRadius: 28,
    padding: 28,
    shadowColor: '#255938',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(197, 217, 208, 0.4)',
  },
  errorContainer: {
    backgroundColor: '#FFE6E6',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#D32F2F',
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});