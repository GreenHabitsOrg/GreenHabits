import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";


import AuthHeader from "../page_assets/Auth/AuthHeader";
import AuthInputs from "../page_assets/Auth/AuthInputs";
import AuthActions from "../page_assets/Auth/AuthActions";
import AuthFooter from "../page_assets/Auth/AuthFooter";
import { useAuth } from "../page_assets/Auth/Hooks";

export default function Auth({ setIsAuthenticated }) {
  const auth = useAuth();

  // 2. AICI MODIFICAM: Cream o functie care verifica contul fictiv
  const handleAuthSubmit = async () => {
    // Verificam datele fictive (doar pe modul Login)
    if (auth.isLoginMode) {
        if (auth.email === "test@green.com" && auth.password === "123") {
            setIsAuthenticated(true); // Succes! Te trimite in Home
            return;
        }
    }
    
    // Daca datele nu sunt bune sau esti pe Sign Up, apelam logica originala din hook
    const result = await auth.submitAuth();
    if (result) {
      setIsAuthenticated(true);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-fundal" edges={['top', 'bottom']}>
      <View className="flex-1 px-6 justify-center">
        <AuthHeader isLoginMode={auth.isLoginMode} />

        <AuthInputs {...auth} />

        {auth.error !== "" && (
          <Text className="text-red-600 text-center mb-2 font-medium">
            {auth.error}
          </Text>
        )}

        {/* 3. AICI MODIFICAM: Trimitem handleAuthSubmit in loc de auth.submitAuth */}
        <AuthActions
          isLoginMode={auth.isLoginMode}
          submitAuth={handleAuthSubmit}
          loginUserWithGoogle={async () => {
            const res = await auth.loginUserWithGoogle();
            if (res) setIsAuthenticated(true);
          }}
        />

        <AuthFooter
          isLoginMode={auth.isLoginMode}
          setIsLoginMode={auth.setIsLoginMode}
        />
      </View>
    </SafeAreaView>
  );
}