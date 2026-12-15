import { Redirect } from "expo-router";
import { useAuthStore } from "@/store";
import { View, ActivityIndicator } from "react-native";

const Index = () => {
  const { userInfo, _hasHydrated } = useAuthStore();

  // Mientras AsyncStorage carga los datos en el APK de EAS, mostramos un splash/loader limpio
  if (!_hasHydrated) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" }}>
        <ActivityIndicator size="large" color="#11314a" />
      </View>
    );
  }

  // Si ya cargó y hay usuario, vamos directo al home
  if (userInfo) {
    return <Redirect href="/(root)/(tabs)/home" />;
  }

  // Si no hay sesión, vamos al welcome
  return <Redirect href="/(auth)/welcome" />;
};

export default Index;