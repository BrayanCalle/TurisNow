
import React, { useEffect, useRef } from "react";
import { Alert, Image } from "react-native";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import Constants from "expo-constants";

import CustomButton from "@/components/CustomButton";
import { icons } from "@/constants";
import { socialLoginBackend } from "@/services/userService";
import { useAuthStore } from "@/store";

WebBrowser.maybeCompleteAuthSession();

interface OAuthProps {
  onRequireComplete?: (data: any) => void;
  onSuccess?: (data: any) => void;
}

export default function GoogleOAuth({
  onRequireComplete,
  onSuccess,
}: OAuthProps) {
  const setUserInfo = useAuthStore((state) => state.setUserInfo);

  const extra = Constants.expoConfig?.extra as {
    googleAndroidClientId?: string;
  };

  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: extra?.googleAndroidClientId,
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  });

  const processing = useRef(false);

  useEffect(() => {
    if (response?.type !== "success") return;
    if (processing.current) return;

    processing.current = true;

    const handleGoogleResponse = async () => {
      try {
        const accessToken =
          response.authentication?.accessToken ||
          (response.params as any)?.access_token;

        if (!accessToken) {
          throw new Error("No se pudo obtener el token de Google.");
        }

        const userInfoResponse = await fetch(
          "https://www.googleapis.com/oauth2/v3/userinfo",
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        if (!userInfoResponse.ok) {
          throw new Error("No se pudieron obtener los datos de Google.");
        }

        const googleUser = await userInfoResponse.json();

        const result = await socialLoginBackend({
          provider: "google",
          email: googleUser.email,
          nombres: googleUser.given_name || googleUser.name,
          apellidos: googleUser.family_name || "",
          foto: googleUser.picture,
        });

        if (!result.success) {
          throw new Error(result.error || "Error en el inicio de sesión.");
        }

        if (result.requiere_completar_datos) {
          onRequireComplete?.(result.data);
        } else {
          setUserInfo(result.data);
          onSuccess?.(result.data);
        }
      } catch (error) {
        console.error("Error procesando Google Login:", error);

        Alert.alert(
          "Error",
          error instanceof Error
            ? error.message
            : "Ocurrió un error al iniciar sesión."
        );
      } finally {
        processing.current = false;
      }
    };

    handleGoogleResponse();
  }, [response]);

  const handleGoogleSignIn = async () => {
    try {
      await promptAsync();
    } catch (error) {
      console.error("Error Google Auth:", error);
      Alert.alert("Error", "No se pudo conectar con Google.");
    }
  };

  return (
    <CustomButton
      title="Continuar con Google"
      className="mt-3 w-full shadow-none"
      IconLeft={() => (
        <Image
          source={icons.google}
          resizeMode="contain"
          className="w-5 h-5 mx-2"
        />
      )}
      bgVariant="outline"
      textVariant="primary"
      onPress={handleGoogleSignIn}
      disabled={!request || processing.current}
    />
  );
}
