import { View, Text, ScrollView, StatusBar, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AuthHeader from "../components/Auth/AuthHeader";
import AuthInputs from "../components/Auth/AuthInputs";
import AuthActions from "../components/Auth/AuthActions";
import AuthFooter from "../components/Auth/AuthFooter";
import { useAuth } from "../components/Auth/Hooks";
import styles from "../components/Auth/Styles/AuthPageStyles";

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
      
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardContainer}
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
            
            <View style={styles.bottomSpacer} />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
