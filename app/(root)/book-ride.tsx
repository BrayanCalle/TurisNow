import { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import RideLayout from "@/components/RideLayout";
import yellowTaxi from "@/assets/images/taxi-amarillo-3d.png";
import { useDriverStore, useLocationStore } from "@/store";
import { icons } from "@/constants";
import { updateRideStatus } from "@/services/rideService";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type RideStatus = "ACEPTADO" | "EN_CAMINO" | "EN_CURSO";

const BookRide = () => {
  const { id_viaje, id_conductor } = useLocalSearchParams();
  const { userAddress, destinationAddress } = useLocationStore();
  const { drivers, selectedDriver } = useDriverStore();

  const [rideStatus, setRideStatus] = useState<RideStatus>("ACEPTADO");
  const insets = useSafeAreaInsets();

  const driverDetails =
    drivers?.find(
      (driver: any) => +(driver.id_conductor ?? driver.id) === +(selectedDriver || id_conductor || 0)
    ) || drivers?.[0];

  const driverName = `${driverDetails?.nombres || ""} ${
    driverDetails?.apellidos || ""
  }`.trim();
  const driverPhoto = driverDetails?.foto;
  const driverRating = driverDetails?.rating;
  const driverLicencia = driverDetails?.licencia;

  const vehiclePlate = driverDetails?.vehiculo?.placa || driverDetails?.placa;
  const vehicleBrand = driverDetails?.vehiculo?.marca || driverDetails?.marca;
  const vehicleModel = driverDetails?.vehiculo?.modelo || driverDetails?.modelo;
  const vehicleColor = driverDetails?.vehiculo?.color || driverDetails?.color;

  useEffect(() => {
    if (id_viaje) updateRideStatus(Number(id_viaje), "ACEPTADO");

    const timer1 = setTimeout(() => {
      setRideStatus("EN_CAMINO");
      if (id_viaje) updateRideStatus(Number(id_viaje), "EN_CAMINO");
    }, 5000);

    const timer2 = setTimeout(() => {
      setRideStatus("EN_CURSO");
      if (id_viaje) updateRideStatus(Number(id_viaje), "EN_CURSO");
    }, 10000);

    const timer3 = setTimeout(async () => {
      if (id_viaje) await updateRideStatus(Number(id_viaje), "FINALIZADO");
      router.replace({
        pathname: "/(root)/ride-completed",
        params: { id_viaje, id_conductor: driverDetails?.id_conductor },
      });
    }, 15000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [id_viaje]);

  const renderHeader = () => {
    switch (rideStatus) {
      case "ACEPTADO":
        return (
          <View className="px-5 bg-neutral-50 flex-row items-center justify-between py-2">
            <View className="flex-row items-center">
              <Text className="text-xs mr-2">⏳</Text>
              <Text className="text-xs font-JakartaMedium text-primary-500">
                El conductor llegará en
              </Text>
            </View>
            <View className="bg-[#11314a] px-3.5 py-1.5 rounded-full border border-neutral-700">
              <Text className="text-xs font-JakartaBold text-white tracking-wide">
                05.21 Mins
              </Text>
            </View>
          </View>
        );

      case "EN_CAMINO":
        return (
          <View className="px-5 bg-neutral-50 flex-row items-center justify-between py-2">
            <View className="flex-row items-center">
              <Text className="text-xs mr-2">📍</Text>
              <Text className="text-xs font-JakartaBold text-primary-500">
                ¡Tu taxi ha llegado!
              </Text>
            </View>
            <View className="bg-emerald-600 px-3.5 py-1.5 rounded-full">
              <Text className="text-xs font-JakartaBold text-white tracking-wide">
                Esperándote
              </Text>
            </View>
          </View>
        );

      case "EN_CURSO":
        return (
          <View className="px-5 bg-neutral-50 flex-row items-center justify-between py-2">
            <View className="flex-row items-center">
              <Text className="text-xs mr-2">🚖</Text>
              <Text className="text-xs font-JakartaBold text-primary-500">
                Viaje en curso rumbo al destino
              </Text>
            </View>
            <View className="bg-[#11314a] px-3.5 py-1.5 rounded-full">
              <Text className="text-xs font-JakartaBold text-white tracking-wide">
                En marcha
              </Text>
            </View>
          </View>
        );
    }
  };

  const dynamicSnapPoints = insets.bottom > 0 ? ["48%", "82%"] : ["54%", "94%"];; 
  return (
    <RideLayout title="" snapPoints={dynamicSnapPoints} backgroundCard="#fff">
      <View className="flex-1">
        {renderHeader()}

        <View className="flex-1 bg-white rounded-xl p-2 border-t border-neutral-100 mt-1">
          <View className="bg-neutral-50 rounded-2xl px-4 py-3 mb-2.5 border border-neutral-100 shadow-sm flex-row items-center justify-between">
            <View className="flex-1 pr-2">
              <Text className="text-xl font-JakartaExtrabold text-primary-500 tracking-wider mb-0.5">
                {vehiclePlate}
              </Text>
              <Text className="text-xs font-JakartaMedium text-neutral-500 uppercase">
                {vehicleBrand} {vehicleModel} • {vehicleColor}
              </Text>
            </View>

            <View className="w-28 h-14 rounded-2xl border border-transparent shadow-sm overflow-hidden items-center justify-center">
              <Image source={yellowTaxi} className="w-full h-full" resizeMode="cover" />
            </View>
          </View>

          <View className="bg-neutral-50 rounded-2xl px-4 py-3 mb-2.5 border border-neutral-100 shadow-sm">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <View className="relative">
                  <Image
                    source={{ uri: driverPhoto }}
                    className="w-14 h-14 rounded-2xl border border-neutral-200 object-cover"
                  />
                  <View className="absolute -bottom-2 -right-1 bg-white px-1.5 py-0.5 rounded-full border border-neutral-200 flex-row items-center shadow-xs">
                    <Text className="text-[10px] font-JakartaBold text-primary-500 mr-0.5">
                      {driverRating}
                    </Text>
                    <Ionicons name="star" size={10} color="#EAB308" />
                  </View>
                </View>

                <View className="ml-3.5 flex-1">
                  <Text className="text-base font-JakartaBold text-primary-500" numberOfLines={1}>
                    {driverName}
                  </Text>
                  <Text className="text-xs font-JakartaMedium text-neutral-400 mt-0.5">
                    Licencia: {driverLicencia}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center ml-2">
                <TouchableOpacity className="w-11 h-11 bg-[#11314a] rounded-full border border-neutral-200 items-center justify-center shadow-xs">
                  <Ionicons name="call" size={18} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity className="w-11 h-11 bg-[#11314a] rounded-full items-center justify-center shadow-xs ml-2">
                  <Ionicons name="chatbubble-ellipses" size={18} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View className="bg-neutral-50 rounded-2xl p-4 border border-neutral-100 shadow-sm">
            <View className="flex-row items-center mb-3">
              <Image source={icons.point} className="w-4 h-4 mr-3" resizeMode="contain" />
              <View className="flex-1">
                <Text className="text-[9px] font-JakartaBold text-neutral-400 uppercase tracking-wider">
                  Origen
                </Text>
                <Text className="text-xs font-JakartaSemiBold text-primary-500 mt-0.5" numberOfLines={1}>
                  {userAddress || "Tu ubicación actual"}
                </Text>
              </View>
            </View>

            <View className="ml-2 w-[1px] h-3 bg-neutral-300 my-0.5" />

            <View className="flex-row items-center">
              <Image source={icons.to} className="w-4 h-4 mr-3" resizeMode="contain" />
              <View className="flex-1">
                <Text className="text-[9px] font-JakartaBold text-neutral-400 uppercase tracking-wider">
                  Destino
                </Text>
                <Text className="text-xs font-JakartaSemiBold text-primary-500 mt-0.5" numberOfLines={1}>
                  {destinationAddress || "Destino seleccionado"}
                </Text>
              </View>
            </View>
          </View>

        </View>
      </View>
    </RideLayout>
  );
};

export default BookRide;