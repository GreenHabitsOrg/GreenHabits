import { StatusBar } from 'expo-status-bar';
import { Text, View, TouchableOpacity } from 'react-native';

export default function App() {
  return (
    // Folosim clase Tailwind: ecran complet (flex-1), centrat, fundal violet
    <View className="flex-1 items-center justify-center bg-green-600">
      
      {/* Text mare, alb și îngroșat */}
      <Text className="text-white text-4xl font-bold mb-4">
        Salut, CTRL+ALT+SUSTAIN! 👋
      </Text>
      
      {/* Un text mai mic pentru detalii */}
      <Text className="text-gray-200 text-lg text-center px-5 mb-8">
        Dacă vezi acest ecran verde, înseamnă că totul funcționează perfect!
      </Text>

      {/* Un buton stilizat cu Tailwind (colțuri rotunjite, fundal alb) */}
      <TouchableOpacity className="bg-white py-3 px-6 rounded-full shadow-lg">
        <Text className="text-darkgreen-600 font-bold text-lg">
          Start GreenHabits
        </Text>
      </TouchableOpacity>
      
      <StatusBar style="light" />
    </View>
  );
}