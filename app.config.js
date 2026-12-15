const googleMapsApiKey = process.env.EXPO_PUBLIC_GOOGLE_API_KEY;

export default () => {
  const isEASBuild = process.env.EAS_BUILD === "true";
  return {
    expo: {
      name: "TurisNow",
      slug: "turisnow-pasajero",
      version: "1.0.0",
      orientation: "portrait",
      icon: "./assets/images/icon.png",
      scheme: [
        "turisnow",
        "fb1662741978886760",
      ],
      userInterfaceStyle: "automatic",
      ios: {
        supportsTablet: true,
        bundleIdentifier: "com.innovatics.turisnow",
        config: {
          googleMapsApiKey,
        },
      },
      android: {
        adaptiveIcon: {
          foregroundImage: "./assets/images/adaptive-icon.png",
          backgroundColor: "#11314a",
        },
        package: "com.innovatics.turisnow",
        config: {
          googleMaps: {
            apiKey: googleMapsApiKey,
          },
        },
        intentFilters: [
          {
            action: "VIEW",
            autoVerify: false,
            data: [
              {
                scheme: "com.innovatics.turisnow",
                path: "/oauthredirect",
              },
            ],
            category: ["BROWSABLE", "DEFAULT"],
          },
          // Facebook OAuth
          {
            action: "VIEW",
            data: [
              {
                scheme: "fb1662741978886760",
                host: "authorize",
              },
            ],
            category: ["BROWSABLE", "DEFAULT"],
          },
        ],
      },
      /*web: {
        bundler: "metro",
        output: "server",
        favicon: "./assets/images/favicon.png",
      },*/
      plugins: [
        [
          "expo-splash-screen",
          {
            image: "./assets/images/splash.png",
            imageWidth: 150,
            resizeMode: "contain",
            // backgroundColor: "#FF0000",
            backgroundColor: "#11314a",
          },
        ],
        [
          "expo-router",
          {
            origin: "https://uber.com/",
          },
        ],
        [
          "expo-location",
          {
            locationWhenInUsePermission:
              "Permitir que TurisNow acceda a tu ubicación para mostrar tu posición actual en el mapa y calcular las rutas de viaje.",
            locationAlwaysAndWhenInUsePermission:
              "Permitir que TurisNow acceda a tu ubicación para mostrar tu posición actual en el mapa y calcular las rutas de viaje.",
          },
        ],
      ],
      experiments: {
        typedRoutes: true,
      },
      extra: {
        router: {
          origin: "https://uber.com/",
        },
        eas: {
          projectId: "d9d097ee-7d51-443c-999d-fc18f1e2b478"
        },
        googleAndroidClientId: isEASBuild
            ? process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID // Viene de los secretos de la nube de EAS
            : process.env.EXPO_PUBLIC_GOOGLE_LOCAL_ANDROID_CLIENT_ID, // Viene de tu .env local
      },
    },
  };
};
