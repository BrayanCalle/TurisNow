import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import RideCard from "@/components/RideCard";
import { images } from "@/constants";
import { Ride } from "@/types/type";
import { useAuthStore } from "@/store";
import { fetchUserRides } from "@/services/rideService";

const Rides = () => {
  const { userInfo } = useAuthStore();
  const [recentRides, setRecentRides] = useState<Ride[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadRides() {
      if (!userInfo?.id_usuario) return;
      try {
        setLoading(true);
        const data = await fetchUserRides(userInfo.id_usuario);
        setRecentRides(data);
      } catch (error) {
        console.error("Error al obtener los viajes:", error);
      } finally {
        setLoading(false);
      }
    }

    loadRides();
    console.log(userInfo)
  }, [userInfo?.id_usuario]);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <FlatList
        data={recentRides}
        renderItem={({ item }) => <RideCard ride={item} />}
        keyExtractor={(item, index) => index.toString()}
        className="px-5"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingBottom: 120,
        }}
        ListEmptyComponent={() => (
          <View className="flex flex-col items-center justify-center">
            {!loading ? (
              <>
                <Image
                  source={images.noResult}
                  className="w-40 h-40"
                  alt="No se han encontrado viajes recientes"
                  resizeMode="contain"
                />
                <Text className="text-sm text-primary-500">No se han encontrado viajes recientes</Text>
              </>
            ) : (
              <ActivityIndicator size="small" color="#000" />
            )}
          </View>
        )}
        ListHeaderComponent={
          <>
            <Text className="text-2xl font-JakartaBold my-5 text-primary-500">Actividades</Text>
          </>
        }
      />
    </SafeAreaView>
  );
};

export default Rides;