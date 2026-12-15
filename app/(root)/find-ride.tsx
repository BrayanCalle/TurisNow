import { useEffect } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { BottomSheetView } from "@gorhom/bottom-sheet";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import GoogleTextInput from "@/components/GoogleTextInput";
import RideLayout from "@/components/RideLayout";
import { icons } from "@/constants";
import { reverseGeocodeAddress } from "@/lib/map";
import { useLocationStore } from "@/store";
import { AddressDetails } from "@/types/type";

type ActiveTab = "desde" | "hasta";

const composeAddress = (details: AddressDetails, fallback: string | null) => {
  const parts = [
    details.callePrincipal,
    details.calleSecundaria,
    details.barrio,
    details.referencia,
  ]
    .map((value) => value.trim())
    .filter(Boolean);

  return parts.length ? parts.join(", ") : fallback ?? "";
};

const DetailField = ({
  label,
  value,
  placeholder,
  onChangeText,
}: {
  label: string;
  value: string;
  placeholder: string;
  onChangeText: (text: string) => void;
}) => (
  <View className="mb-2.5">
    <Text className="text-[10px] font-JakartaBold text-neutral-400 uppercase mb-1">
      {label}
    </Text>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#A3A3A3"
      className="bg-neutral-100 rounded-xl px-3.5 py-3 text-[14px] font-JakartaSemiBold text-[#11314a]"
    />
  </View>
);

const FindRide = () => {
  const insets = useSafeAreaInsets();

  const {
    userAddress,
    destinationAddress,
    userLatitude,
    userLongitude,
    destinationLatitude,
    destinationLongitude,
    activeAddressTab,
    setActiveAddressTab,
    originDetails,
    destinationDetails,
    setDestinationLocation,
    setUserLocation,
    setOriginDetails,
    setDestinationDetails,
  } = useLocationStore();

  useEffect(() => {
    if (userAddress && !originDetails.callePrincipal) {
      setOriginDetails({ callePrincipal: userAddress });
    }
  }, [userAddress]);

  const details = activeAddressTab === "desde" ? originDetails : destinationDetails;
  const setDetails =
    activeAddressTab === "desde" ? setOriginDetails : setDestinationDetails;

  const handleSelectMainStreet = async (location: {
    latitude: number;
    longitude: number;
    address: string;
  }) => {
    setDetails({ callePrincipal: location.address });

    if (activeAddressTab === "desde") {
      setUserLocation({
        latitude: location.latitude,
        longitude: location.longitude,
        address: location.address,
      });
    } else {
      setDestinationLocation({
        latitude: location.latitude,
        longitude: location.longitude,
        address: location.address,
      });
    }

    const parsed = await reverseGeocodeAddress(location.latitude, location.longitude);
    setDetails({
      ...(!details.calleSecundaria && parsed.calleSecundaria
        ? { calleSecundaria: parsed.calleSecundaria }
        : {}),
      ...(!details.barrio && parsed.barrio ? { barrio: parsed.barrio } : {}),
    });

  };
  const handleConfirm = () => {
    const originAddress = composeAddress(originDetails, userAddress);
    const destAddress = composeAddress(destinationDetails, destinationAddress);

    if (userLatitude != null && userLongitude != null) {
      setUserLocation({
        latitude: userLatitude,
        longitude: userLongitude,
        address: originAddress || userAddress || "Ubicación actual",
      });
    }

    if (destinationLatitude != null && destinationLongitude != null) {
      setDestinationLocation({
        latitude: destinationLatitude,
        longitude: destinationLongitude,
        address: destAddress || destinationAddress || "",
      });
    }

    router.push("/(root)/confirm-ride");
  };

  const dynamicSnapPoints = insets.bottom > 0 ? ["48%", "82%"] : ["54%", "94%"];

  return (
    <RideLayout title="" snapPoints={dynamicSnapPoints} showCenterPin>
      <BottomSheetView
        style={{
          flex: 1,
          paddingHorizontal: 4,
          paddingBottom: insets.bottom > 0 ? insets.bottom + 8 : 0,
        }}
      >
        {/* Selector de Pestañas (Desde / Hasta) */}
        <View className="flex-row mb-3">
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setActiveAddressTab("desde")}
            className={`flex-1 mr-1 rounded-full py-2.5 items-center ${
              activeAddressTab === "desde" ? "bg-[#11314a]" : "bg-neutral-100"
            }`}
          >
            <Text
              className={`text-sm ${
                activeAddressTab === "desde"
                  ? "text-white font-JakartaBold"
                  : "text-black font-JakartaMedium"
              }`}
            >
              Desde
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setActiveAddressTab("hasta")}
            className={`flex-1 ml-1 rounded-full py-2.5 items-center ${
              activeAddressTab === "hasta" ? "bg-[#11314a]" : "bg-neutral-100"
            }`}
          >
            <Text
              className={`text-sm ${
                activeAddressTab === "hasta"
                  ? "text-white font-JakartaBold"
                  : "text-black font-JakartaMedium"
              }`}
            >
              Hasta
            </Text>
          </TouchableOpacity>
        </View>

        {/* Contenedor dinámico con key para aislar pestañas */}
        <View className="flex-1" key={activeAddressTab}>
          {/* Calle Principal con Autocompletado */}
          <View
            className="mb-2.5"
            style={{
              zIndex: 1000,
              elevation: 1000,
            }}
          >
            <Text className="text-[10px] font-JakartaBold text-neutral-400 uppercase mb-1">
              Calle principal
            </Text>
            <GoogleTextInput
              icon={icons.target}
              initialLocation={
                activeAddressTab === "desde"
                  ? details.callePrincipal || userAddress || ""
                  : details.callePrincipal || ""
              }
              placeholder={
                activeAddressTab === "desde" ? "Ej: Calle principal" : "Ej: ¿A dónde vas?"
              }
              containerStyle="bg-neutral-100"
              textInputBackgroundColor="#f5f5f5"
              handlePress={handleSelectMainStreet}
            />
          </View>

          {/* Calle Secundaria con Autocompletado */}
          <View
            className="mb-2.5"
            style={{
              zIndex: 1,
              elevation: 1,
            }}
          >
            <Text className="text-[10px] font-JakartaBold text-neutral-400 uppercase mb-1">
              Calle secundaria
            </Text>
            <GoogleTextInput
              icon={icons.map}
              initialLocation={details.calleSecundaria || ""}
              placeholder="Ej: Atahualpa"
              containerStyle="bg-neutral-100"
              textInputBackgroundColor="#f5f5f5"
              handlePress={(location) => {
                setDetails({ calleSecundaria: location.address });
              }}
            />
          </View>

          {/* Campos Manuales en Fila */}
          <View className="flex-row">
            <View className="flex-1 mr-1">
              <DetailField
                label="Barrio / Sector"
                value={details.barrio}
                placeholder="Ej: Centro"
                onChangeText={(barrio) => setDetails({ barrio })}
              />
            </View>
            <View className="flex-1 ml-1">
              <DetailField
                label="Referencia"
                value={details.referencia}
                placeholder="Frente a farmacia"
                onChangeText={(referencia) => setDetails({ referencia })}
              />
            </View>
          </View>
        </View>
        {/* Fila Inferior: Botón de Pedir Taxi (izq) y Selector de Efectivo (der) */}
        <View className="flex-row items-center mt-2 mb-2">
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={handleConfirm}
            className="flex-1 bg-[#11314a] rounded-full py-3.5 items-center justify-center mr-2"
          >
            <Text className="text-white text-base font-JakartaBold">Pedir un <Text className="text-[#ebac16]">Taxi</Text></Text>
          </TouchableOpacity>

          <View className="flex-row items-center bg-neutral-100 rounded-full px-3.5 py-3.5">
            <Ionicons name="cash-outline" size={20} color="#16A34A" />
            <Text className="ml-2 text-sm font-JakartaSemiBold text-primary-500">
              Efectivo
            </Text>
          </View>
        </View>
      </BottomSheetView>
    </RideLayout>
  );
};

export default FindRide;