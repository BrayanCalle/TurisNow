import { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  ScrollView,
  Platform,
  Keyboard,
  BackHandler,
  Image,
} from "react-native";
import { router, useLocalSearchParams, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { images } from "@/constants";
import { getRideDetails, rateDriver } from "@/services/rideService";
import { useDriverStore, useLocationStore } from "@/store";

const RideCompleted = () => {
  const { id_viaje, id_conductor } = useLocalSearchParams();

  const [rating, setRating] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [comentario, setComentario] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [rideData, setRideData] = useState<any>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const scrollViewRef = useRef<ScrollView>(null);
  const { clearDestination } = useLocationStore();
  const { setSelectedDriver } = useDriverStore();

  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates.height);
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 150);
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    const fetchRealData = async () => {
      if (id_viaje) {
        const result = await getRideDetails(Number(id_viaje));
        if (result.success) {
          setRideData(result.data);
        }
      }
      setFetching(false);
    };
    fetchRealData();
  }, [id_viaje]);

  useEffect(() => {
    const backAction = () => {
      if (keyboardHeight > 0) {
        Keyboard.dismiss();
      }
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [keyboardHeight]);

  const handleFinishRide = async (isSkipped = false) => {
    if (!isSkipped) {
      if (rating === 0) {
        setErrorMessage("Por favor, selecciona al menos 1 estrella para enviar tu calificación.");
        return;
      }

      setLoading(true);
      setErrorMessage("");

      await rateDriver({
        id_viaje: Number(id_viaje) || rideData?.id_viaje || 1,
        id_pasajero: rideData?.id_pasajero || 1,
        id_conductor: Number(id_conductor) || rideData?.id_conductor || 2,
        calificacion: rating,
        comentario: comentario,
      });
      setLoading(false);
    }

    clearDestination();
    setSelectedDriver(null);
    router.replace("/(root)/(tabs)/home");
  };

  if (fetching) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  const displayFare = rideData?.tarifa_final || rideData?.tarifa_estimada;

  return (
    <>
      <Stack.Screen
        options={{
          title: "Resumen del Viaje",
          headerTitleAlign: "center",
          headerBackVisible: false,
        }}
      />

      <View className="flex-1 bg-white">
        <ScrollView
          ref={scrollViewRef}
          className="flex-1 bg-white"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "space-between",
            paddingBottom: keyboardHeight > 0 ? keyboardHeight + 0 : 40,
          }}
          showsVerticalScrollIndicator={false}
        >
          <View className="w-full h-[180px] bg-[#11314a] items-center justify-center">
            <Image
              source={images.loginturisnow}
              className="z-0 h-[180px] w-[250px]"
              resizeMode="contain"
              // className="z-0 w-full h-[180px] w-[250px]"
            />
          </View>
          <View className="flex-1 justify-between px-6 pt-6">
            <View className="items-center">
              <Text className="text-2xl font-JakartaBold text-primary-500 mb-2">
                ¡Viaje Finalizado!
              </Text>
              <Text className="text-sm font-JakartaMedium text-primary-500 text-center">
                Esperamos que hayas disfrutado tu recorrido con TurisNow.
              </Text>

              {/* Tarifa Final */}
              <View className="my-5 bg-neutral-100 px-6 py-4 rounded-2xl items-center w-full border border-neutral-200">
                <Text className="text-xs font-JakartaBold text-neutral-400 uppercase">
                  Total a pagar (Efectivo)
                </Text>
                <Text className="text-3xl font-JakartaExtrabold text-primary-500 mt-1">
                  ${displayFare ? Number(displayFare).toFixed(2) : "0.00"}
                </Text>
              </View>

              {/* Selector de Estrellas Interactivo */}
              <Text className="text-sm font-JakartaBold text-primary-500 mb-3">
                ¿Cómo calificarías al conductor?
              </Text>
              <View className="flex-row space-x-3 mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => {
                      setRating(star);
                      if (errorMessage) setErrorMessage("");
                    }}
                  >
                    <Ionicons
                      name={star <= rating ? "star" : "star-outline"}
                      size={36}
                      color="#EAB308"
                    />
                  </TouchableOpacity>
                ))}
              </View>

              {/* Mensaje de error visible si intenta enviar con 0 estrellas */}
              {errorMessage ? (
                <Text className="text-xs font-JakartaSemiBold text-red-500 mb-3 text-center">
                  {errorMessage}
                </Text>
              ) : (
                <View className="h-3 mb-1" />
              )}

              {/* Campo de Comentarios Opcional */}
              <TextInput
                className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl p-4 text-sm font-JakartaMedium text-primary-500 h-24 text-top"
                placeholder="Escribe un comentario opcional..."
                placeholderTextColor="#A3A3A3"
                multiline
                value={comentario}
                onChangeText={setComentario}
              />
            </View>

            {/* Botones de Acción */}
            <View className="space-y-3 mt-6">
              <TouchableOpacity
                className="w-full bg-[#11314a] py-4 rounded-full items-center shadow-md mb-2"
                onPress={() => handleFinishRide(false)}
                disabled={loading}
              >
                <Text className="text-white font-JakartaBold text-base">
                  {loading ? "Guardando..." : "Enviar Calificación"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="w-full py-2 items-center"
                onPress={() => handleFinishRide(true)}
              >
                <Text className="text-neutral-400 font-JakartaSemiBold text-sm">
                  Omitir por ahora
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </>
  );
}

export default RideCompleted;