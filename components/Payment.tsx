import React, { useState } from "react";
import { Alert, Image, Text, View } from "react-native";
import { ReactNativeModal } from "react-native-modal";
import { router } from "expo-router";

import CustomButton from "@/components/CustomButton";
import { images } from "@/constants";
import { useLocationStore, useAuthStore } from "@/store";
import { supabase } from "@/services/supabase";
import { PaymentProps } from "@/types/type";

const Payment = ({
  fullName,
  email,
  amount,
  driverId,
  rideTime,
}: PaymentProps) => {
  const {
    userAddress,
    userLongitude,
    userLatitude,
    destinationLatitude,
    destinationAddress,
    destinationLongitude,
  } = useLocationStore();

  const { userInfo } = useAuthStore();
  const [success, setSuccess] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  // Inserción directa en Supabase para el viaje en efectivo (esquema en español)
  const handleCashRideConfirmation = async () => {
    console.log(userInfo)
    if (!userInfo?.id_usuario) {
      Alert.alert("Error", "No se encontró información del usuario autenticado.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from("viajes").insert([
        {
          id_pasajero: userInfo.id_usuario,
          id_conductor: driverId ? Number(driverId) : null,
          origen: userAddress,
          destino: destinationAddress,
          lat_origen: userLatitude,
          lng_origen: userLongitude,
          lat_destino: destinationLatitude,
          lng_destino: destinationLongitude,
          tiempo_estimado: Math.round(Number(rideTime)),
          tarifa_estimada: parseFloat(amount),
          tipo_pago: "efectivo",
          estado: "PENDIENTE",
        },
      ]);

      if (error) throw error;

      setSuccess(true);
    } catch (error: any) {
      console.error("Error al crear el viaje en efectivo en Supabase:", error);
      Alert.alert("Error", "No se pudo procesar la solicitud del viaje.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <CustomButton
        title="Confirmar viaje (Efectivo)"
        className="my-10"
        onPress={handleCashRideConfirmation}
        disabled={loading}
      />

      <ReactNativeModal
        isVisible={success}
        onBackdropPress={() => setSuccess(false)}
      >
        <View className="flex flex-col items-center justify-center bg-white p-7 rounded-2xl">
          <Image source={images.check} className="w-28 h-28 mt-5" />

          <Text className="text-2xl text-center font-JakartaBold mt-5">
            ¡Viaje solicitado con éxito!
          </Text>

          <Text className="text-md text-general-200 font-JakartaRegular text-center mt-3">
            Gracias por tu reserva. El pago se realizará en efectivo directamente al conductor.
          </Text>

          <CustomButton
            title="Volver al inicio"
            onPress={() => {
              setSuccess(false);
              router.push("/(root)/(tabs)/home");
            }}
            className="mt-5"
          />
        </View>
      </ReactNativeModal>
    </>
  );
};

export default Payment;