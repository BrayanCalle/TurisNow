import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

import { icons } from "@/constants";
import { formatTime } from "@/lib/utils";

const DriverCard = ({ item, selected, setSelected }: any) => {
    // Identificador único del conductor (soporta id_conductor de Supabase o id genérico)
    const driverId = item.id_conductor ?? item.id;

    return (
        <TouchableOpacity
            onPress={setSelected}
            className={`${
                selected === driverId ? "bg-general-600" : "bg-white"
            } flex flex-row items-center justify-between py-5 px-3 rounded-xl mb-3`}
        >
            {/* Foto de perfil del usuario/conductor */}
            <Image
                source={{ uri: item.foto || item.profile_image_url }}
                className="w-14 h-14 rounded-full"
            />

            <View className="flex-1 flex flex-col items-start justify-center mx-3">
                <View className="flex flex-row items-center justify-start mb-1">
                    {/* Nombres y Apellidos unidos correctamente */}
                    <Text className="text-lg font-JakartaBold">
                        {item.nombres || item.first_name || "Conductor"} {item.apellidos || item.last_name || ""}
                    </Text>

                    <View className="flex flex-row items-center space-x-1 ml-2">
                        <Image source={icons.star} className="w-3.5 h-3.5"/>
                        <Text className="text-sm font-JakartaRegular">{item.rating || "5.0"}</Text>
                    </View>
                </View>

                <View className="flex flex-row items-center justify-start">
                    <View className="flex flex-row items-center">
                        <Image source={icons.dollar} className="w-4 h-4"/>
                        <Text className="text-sm font-JakartaRegular ml-1">
                            ${item.price || "0.00"}
                        </Text>
                    </View>

                    <Text className="text-sm font-JakartaRegular text-general-800 mx-1">
                        |
                    </Text>

                    <Text className="text-sm font-JakartaRegular text-general-800">
                        {formatTime(parseInt(`${item.time}`) || 5)}
                    </Text>

                    <Text className="text-sm font-JakartaRegular text-general-800 mx-1">
                        |
                    </Text>

                    <Text className="text-sm font-JakartaRegular text-general-800">
                        {item.asientos || item.car_seats || 5} asientos
                    </Text>
                </View>
            </View>

        </TouchableOpacity>
    );
};

export default DriverCard;