import { useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, Image } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import RideLayout from "@/components/RideLayout";
import { icons } from "@/constants";
import { useLocationStore, useDriverStore, useAuthStore } from "@/store";
import { createRideRequest } from "@/services/rideService"; // Ya no necesitamos importar getPasajeroId aquí
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ConfirmRide = () => {
  const { userAddress, destinationAddress, userLatitude, userLongitude, destinationLatitude, destinationLongitude } = useLocationStore();
  const { drivers, setSelectedDriver } = useDriverStore();
  const { userInfo } = useAuthStore();
  const insets = useSafeAreaInsets();

  // Flag para evitar que el efecto se ejecute 2 veces (Strict Mode / re-renders)
  const isCreatingRide = useRef(false);

  useEffect(() => {
    const initRide = async () => {
      if (isCreatingRide.current) return;
      isCreatingRide.current = true;

      try {
        const rideData = {
          userId: userInfo?.id_usuario || 1, // Pasamos directamente el id_usuario del store (ej: 7)
          originAddress: userAddress || "Ubicación actual",
          destinationAddress: destinationAddress || "Destino seleccionado",
          originLat: userLatitude || 0,
          originLng: userLongitude || 0,
          destinationLat: destinationLatitude || 0,
          destinationLongitude: destinationLongitude || 0,
          farePrice: 2.70,
        };

        // Se crea UN SOLO viaje en Supabase (el servicio se encargará de traducir el id_usuario a id_pasajero)
        const newRide = await createRideRequest(rideData);

        if (drivers && drivers.length > 0) {
          const randomIndex = Math.floor(Math.random() * drivers.length);
          const selected = drivers[randomIndex];
          setSelectedDriver(selected.id_conductor);

          setTimeout(() => {
            router.replace({
              pathname: "/(root)/book-ride",
              params: { 
                id_viaje: newRide.id_viaje,
                id_conductor: selected.id_conductor 
              },
            });
          }, 5000);
        }
      } catch (err) {
        console.error("Error al iniciar viaje:", err);
        isCreatingRide.current = false; // Liberamos el flag en caso de error para reintentar
      }
    };

    initRide();
  }, [drivers]);

  const dynamicSnapPoints = insets.bottom > 0 ? ["48%", "82%"] : ["54%", "94%"];;

  return (
    <RideLayout title="" snapPoints={dynamicSnapPoints}>
      <View className="flex-1 px-4">
        
        {/* Cabecera: Buscando conductor */}
        <View className="flex-row items-center justify-center bg-neutral-100 rounded-2xl py-3 px-4 mb-4">
          <ActivityIndicator size="small" color="#000" />
          <Text className="ml-3 text-sm font-JakartaBold text-primary-500">
            Buscando conductor cercano...
          </Text>
        </View>

        {/* Resumen de Ruta */}
        <View className="bg-neutral-50 rounded-2xl p-4 mb-4 border border-neutral-200">
          <View className="flex-row items-center mb-3">
            <Image source={icons.point} className="w-5 h-5 mr-3" resizeMode="contain" />
            <View className="flex-1">
              <Text className="text-[10px] font-JakartaBold text-neutral-400 uppercase">Origen</Text>
              <Text className="text-sm font-JakartaSemiBold text-primary-500" numberOfLines={1}>
                {userAddress || "Ubicación actual"}
              </Text>
            </View>
          </View>

          <View className="ml-2.5 w-0.5 h-4 bg-neutral-300 my-0.5" />

          <View className="flex-row items-center mt-1">
            <Image source={icons.to} className="w-5 h-5 mr-3" resizeMode="contain" />
            <View className="flex-1">
              <Text className="text-[10px] font-JakartaBold text-neutral-400 uppercase">Destino</Text>
              <Text className="text-sm font-JakartaSemiBold text-primary-500" numberOfLines={1}>
                {destinationAddress || "Destino seleccionado"}
              </Text>
            </View>
          </View>
        </View>

        {/* Monto Estimado y Método de Pago */}
        <View className="flex-row items-center justify-between bg-neutral-100 rounded-2xl p-4 mb-6">
          <View className="flex-row items-center">
            <Ionicons name="cash-outline" size={22} color="#16A34A" />
            <Text className="ml-3 text-base font-JakartaMedium text-primary-500">Tarifa estimada (Efectivo)</Text>
          </View>
          <Text className="text-lg font-JakartaBold text-green-600">$2.70</Text>
        </View>

        {/* Botón de Cancelar Solicitud */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => router.back()}
          className="w-full bg-red-50 border border-red-200 rounded-full py-4 items-center justify-center"
        >
          <Text className="text-red-600 text-base font-JakartaBold">Cancelar solicitud</Text>
        </TouchableOpacity>

      </View>
    </RideLayout>
  );
};

export default ConfirmRide;