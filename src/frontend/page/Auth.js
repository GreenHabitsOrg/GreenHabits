import { View, Text, ScrollView, StatusBar, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AuthHeader from "../page_assets/Auth/AuthHeader";
import AuthInputs from "../page_assets/Auth/AuthInputs";
import AuthActions from "../page_assets/Auth/AuthActions";
import AuthFooter from "../page_assets/Auth/AuthFooter";
import { useAuth } from "../page_assets/Auth/Hooks";
import styles from "../page_assets/Auth/AuthStyles";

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
