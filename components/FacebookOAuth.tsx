import { router } from "expo-router";
import { Alert, Image } from "react-native";
import * as WebBrowser from "expo-web-browser";
import * as Facebook from "expo-auth-session/providers/facebook";

import CustomButton from "@/components/CustomButton";
import { icons } from "@/constants"; // Asegúrate de tener o agregar un ícono de facebook en tus constantes
import { socialLoginBackend } from "@/services/userService";
import { useAuthStore } from "@/store";

WebBrowser.maybeCompleteAuthSession();

export default function FacebookOAuth() {
  const setUserInfo = useAuthStore((state) => state.setUserInfo);

  const [request, response, promptAsync] = Facebook.useAuthRequest({
    clientId: process.env.EXPO_PUBLIC_FACEBOOK_APP_ID,
  });

  const handleFacebookSignIn = async () => {
    try {
      const res = await promptAsync();

      if (res?.type === "success") {
        const { authentication } = res;
        const accessToken = authentication?.accessToken;

        if (!accessToken) {
          Alert.alert("Error", "No se pudo obtener el token de Facebook.");
          return;
        }

        // Consultar el perfil de Graph API de Facebook
        const fbResponse = await fetch(`https://graph.facebook.com/me?fields=id,name,email,picture.type(large)&access_token=${accessToken}`);
        const fbUser = await fbResponse.json();

        const nameParts = fbUser.name ? fbUser.name.split(" ") : ["", ""];
        const nombres = nameParts[0];
        const apellidos = nameParts.slice(1).join(" ");
        const foto = fbUser.picture?.data?.url || "";

        const result = await socialLoginBackend({
          provider: 'facebook',
          email: fbUser.email || `${fbUser.id}@facebook.com`, // En caso de que FB oculte el correo
          nombres,
          apellidos,
          foto,
        });

        if (result.success) {
          if (result.requiere_completar_datos) {
            router.push({
              pathname: "/(auth)/sign-up",
              params: result.data,
            });
          } else {
            setUserInfo(result.data);
            router.replace("/(root)/(tabs)/home");
          }
        } else {
          Alert.alert("Error", result.error || "No se pudo iniciar sesión con Facebook.");
        }
      }
    } catch (error) {
      console.error("Error Facebook Auth:", error);
      Alert.alert("Error", "Ocurrió un error al conectar con Facebook.");
    }
  };

  return (
    <CustomButton
      title="Continuar con Facebook"
      className="mt-3 w-full shadow-none"
      IconLeft={() => <Image source={icons.facebook} resizeMode="contain" className="w-5 h-5 mx-2" />}
      bgVariant="outline"
      textVariant="primary"
      onPress={handleFacebookSignIn}
      disabled={!request}
    />
  );
}