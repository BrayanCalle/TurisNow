import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { router } from "expo-router";

import Map from "@/components/Map";
import { icons } from "@/constants";
import { useLocationStore, useAuthStore } from "@/store";
import { Ride } from "@/types/type";
import { fetchUserRides } from "@/services/rideService";

const Home = () => {
  const { userInfo, clearUserInfo } = useAuthStore();
  const { setUserLocation, setDestinationLocation } = useLocationStore();

  const handleSignOut = () => {
    clearUserInfo();
    router.replace("/(auth)/sign-in");
  };

  const [, setHasPermission] = useState<boolean>(false);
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
        console.error("Error fetching recent rides:", error);
      } finally {
        setLoading(false);
      }
    }

    loadRides();
  }, [userInfo?.id_usuario]);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          setHasPermission(false);
          return;
        }

        setHasPermission(true);
        const location = await Location.getCurrentPositionAsync({});
        const { latitude, longitude } = location.coords;

        let addressLabel = "Ubicación actual";
        try {
          const address = await Location.reverseGeocodeAsync({ latitude, longitude });
          if (address && address.length > 0) {
            const place = address[0];
            // Si name es un Plus Code (contiene '+'), usamos el nombre de la calle real (place.street)
            const isPlusCode = place.name?.includes("+");
            const streetName = !isPlusCode && place.name ? place.name : (place.street || "");
            const cityName = place.city || place.subregion || "Macará";

            addressLabel = streetName ? `${streetName}, ${cityName}` : cityName;
          }
        } catch (geoError) {
          console.log("Falló el reverseGeocode:", geoError);
        }

        setUserLocation({
          latitude,
          longitude,
          address: addressLabel,
        });
      } catch (error) {
        console.error("Error crítico en ubicación:", error);
      }
    })();
  }, [setUserLocation]);

  const recentDestinations = useMemo(() => {
    if (!recentRides?.length) return [];

    const seen = new Set<string>();
    return recentRides.filter((ride) => {
      const key = (ride.destino || "").trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 3);
  }, [recentRides]);

  const handleOpenSearch = () => {
    router.push("/(root)/find-ride");
  };

  const handleRecentDestinationPress = (ride: Ride) => {
    const latitude = Number(ride.lat_destino);
    const longitude = Number(ride.lng_destino);

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;

    setDestinationLocation({
      latitude,
      longitude,
      address: ride.destino,
    });
    router.push("/(root)/find-ride");
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <FlatList
        data={recentDestinations}
        keyExtractor={(item) => item.id_viaje}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 120 }}
        ListHeaderComponent={
          <View className="px-5">
            <View className="flex-row items-center justify-center mt-4 mb-6">
              <Text className="text-3xl font-JakartaBold text-primary-500">Turis<Text className="text-[#ebac16]">Now</Text></Text>
              <TouchableOpacity
                onPress={handleSignOut}
                className="absolute right-0 justify-center items-center w-10 h-10 rounded-full bg-neutral-100"
              >
                <Image source={icons.out} className="w-4 h-4" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleOpenSearch}
              className="flex-row items-center bg-neutral-100 rounded-full px-5 py-4 mb-4 shadow-sm shadow-neutral-300"
            >
              <Ionicons name="search" size={22} color="#11314a" />
              <Text className="ml-3 text-lg font-JakartaSemiBold text-primary-500">
                ¿A dónde vas?
              </Text>
            </TouchableOpacity>

            {loading || recentDestinations.length === 0 ? (
              <View className="bg-neutral-100 rounded-2xl overflow-hidden mb-2">
                {loading ? (
                  <View className="py-6 items-center">
                    <ActivityIndicator size="small" color="#111" />
                  </View>
                ) : (
                  <View className="py-5 px-4">
                    <Text className="text-sm font-JakartaMedium text-primary-500">
                      Aún no tienes destinos recientes
                    </Text>
                  </View>
                )}
              </View>
            ) : null}
          </View>
        }
        renderItem={({ item, index }) => (
          <View className="px-5">
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => handleRecentDestinationPress(item)}
              className={`flex-row items-center bg-neutral-100 px-4 py-3.5 ${
                index === 0 ? "rounded-t-2xl" : ""
              } ${index === recentDestinations.length - 1 ? "rounded-b-2xl" : ""}`}
            >
              <View className="w-9 h-9 rounded-full bg-white items-center justify-center">
                <Ionicons name="time-outline" size={18} color="#11314a" />
              </View>
              <View className="flex-1 ml-3 mr-2">
                <Text
                  className="text-base font-JakartaBold text-primary-500"
                  numberOfLines={1}
                >
                  {item.destino}
                </Text>
                {item.origen ? (
                  <Text
                    className="text-xs font-JakartaMedium text-primary-500 mt-0.5"
                    numberOfLines={1}
                  >
                    {item.origen}
                  </Text>
                ) : null}
              </View>
              <Ionicons name="chevron-forward" size={18} color="#11314a" />
            </TouchableOpacity>
            {index < recentDestinations.length - 1 ? (
              <View className="bg-neutral-100 px-4">
                <View className="h-[1px] bg-neutral-200 ml-12" />
              </View>
            ) : null}
          </View>
        )}
        ListFooterComponent={
          <View className="px-5 mt-2">
            <Text className="text-lg font-JakartaBold mb-3 text-white">Taxis cercanos</Text>
            <View className="w-full h-[220px] overflow-hidden rounded-2xl">
              <Map height="100%" />
            </View>
          </View>
        }
      />
    </SafeAreaView>
  );
};

export default Home;
