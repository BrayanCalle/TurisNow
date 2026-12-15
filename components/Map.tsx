import { icons } from "@/constants";
import { calculateDriverTimes, calculateRegion, generateMarkersFromData, reverseGeocodeAddress } from "@/lib/map";
import { useDriverStore, useLocationStore } from "@/store";
import { Driver, MarkerData } from "@/types/type";
import { fetchDrivers } from "@/services/driverService";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, DimensionValue, Image, Text, View } from "react-native";
import MapView, { Marker, Polyline, PROVIDER_DEFAULT, Region } from "react-native-maps";

const googleMapsApiKey = process.env.EXPO_PUBLIC_GOOGLE_API_KEY || "";
const ROUTES_API_URL = "https://routes.googleapis.com/directions/v2:computeRoutes";

// Decodificador ligero de polilíneas de Google (sin librerías externas)
const decodePolyline = (encoded: string) => {
    const points: { latitude: number; longitude: number }[] = [];
    let index = 0;
    const len = encoded.length;
    let lat = 0;
    let lng = 0;

    while (index < len) {
        let b: number;
        let shift = 0;
        let result = 0;
        do {
            b = encoded.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);
        const dlat = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
        lat += dlat;

        shift = 0;
        result = 0;
        do {
            b = encoded.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);
        const dlng = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
        lng += dlng;

        points.push({
            latitude: lat / 1e5,
            longitude: lng / 1e5,
        });
    }
    return points;
};

interface MapProps {
    height?: DimensionValue;
    showCenterPin?: boolean;
}

const Map = ({ height = "46%", showCenterPin = false }: MapProps) => {
    const [drivers, setDriversList] = useState<Driver[] | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [routeCoordinates, setRouteCoordinates] = useState<{ latitude: number; longitude: number }[]>([]);

    const mapRef = useRef<MapView>(null);
    const geocodeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const skipNextRegionChangeRef = useRef(false);
    const hasInitializedPinRef = useRef(false);

    const {
        userLongitude,
        userLatitude,
        destinationLongitude,
        destinationLatitude,
        activeAddressTab,
        setUserLocation,
        setDestinationLocation,
        setOriginDetails,
        setDestinationDetails,
    } = useLocationStore();
    
    const { selectedDriver, setDrivers } = useDriverStore();
    const [markers, setMarkers] = useState<MarkerData[]>([]);

    useEffect(() => {
        async function loadDrivers() {
            console.log("[MAP] Iniciando loadDrivers | coords:", { userLatitude, userLongitude });
            try {
                setLoading(true);
                const data = await fetchDrivers();
                console.log("[MAP] fetchDrivers ok, count:", Array.isArray(data) ? data.length : data);
                setDriversList(data);
            } catch (err) {
                console.log("[MAP] ERROR en fetchDrivers:", err);
                setError((err as Error).message);
            } finally {
                setLoading(false);
            }
        }

        loadDrivers();
    }, []);

    useEffect(() => {
        if (!showCenterPin || !mapRef.current) return;

        const targetLat = activeAddressTab === "desde" ? userLatitude : destinationLatitude;
        const targetLng = activeAddressTab === "desde" ? userLongitude : destinationLongitude;

        if (targetLat == null || targetLng == null) return;

        if (!hasInitializedPinRef.current) {
            hasInitializedPinRef.current = true;
            return;
        }

        skipNextRegionChangeRef.current = true;
        mapRef.current.animateToRegion(
            {
                latitude: targetLat,
                longitude: targetLng,
                latitudeDelta: 0.005,
                longitudeDelta: 0.005,
            },
            350
        );
    }, [activeAddressTab, destinationLatitude, destinationLongitude, showCenterPin, userLatitude, userLongitude]);

    const region = calculateRegion({
        userLatitude,
        userLongitude,
        destinationLatitude,
        destinationLongitude,
    });

    useEffect(() => {
        if (Array.isArray(drivers)) {
            if (!userLatitude || !userLongitude) return;

            const newMarkers = generateMarkersFromData({
                data: drivers,
                userLatitude,
                userLongitude,
            });

            setMarkers(newMarkers);
        }
    }, [drivers, userLatitude, userLongitude]); 

    useEffect(() => {
        if (markers.length > 0 && destinationLatitude && destinationLongitude) {
            calculateDriverTimes({
                markers, 
                userLatitude,
                userLongitude,
                destinationLatitude,
                destinationLongitude
            }).then((driver) => {
                setDrivers(driver as MarkerData[]);
            });
        }
    }, [markers, destinationLatitude, destinationLongitude]);

    useEffect(() => {
        const fetchRoute = async () => {
            if (!userLatitude || !userLongitude || !destinationLatitude || !destinationLongitude) {
                setRouteCoordinates([]);
                return;
            }

            try {
                const response = await fetch(ROUTES_API_URL, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-Goog-Api-Key": googleMapsApiKey,
                        "X-Goog-FieldMask": "routes.polyline.encodedPolyline",
                    },
                    body: JSON.stringify({
                        origin: {
                            location: {
                                latLng: {
                                    latitude: userLatitude,
                                    longitude: userLongitude,
                                },
                            },
                        },
                        destination: {
                            location: {
                                latLng: {
                                    latitude: destinationLatitude,
                                    longitude: destinationLongitude,
                                },
                            },
                        },
                        travelMode: "DRIVE",
                    }),
                });

                const data = await response.json();

                if (data.error) {
                    console.log("ERROR ROUTES API:", JSON.stringify(data.error, null, 2));
                    setRouteCoordinates([]);
                    return;
                }

                const encoded = data?.routes?.[0]?.polyline?.encodedPolyline;
                if (encoded) {
                    setRouteCoordinates(decodePolyline(encoded));
                }
            } catch (err) {
                console.log("ERROR FETCH RUTA:", err);
            }
        };

        fetchRoute();
    }, [userLatitude, userLongitude, destinationLatitude, destinationLongitude]);

    useEffect(() => {
        return () => {
            if (geocodeTimeoutRef.current) {
                clearTimeout(geocodeTimeoutRef.current);
            }
        };
    }, []);

    const handleRegionChangeComplete = (newRegion: Region) => {
        if (!showCenterPin) return;

        if (skipNextRegionChangeRef.current) {
            skipNextRegionChangeRef.current = false;
            return;
        }

        if (geocodeTimeoutRef.current) {
            clearTimeout(geocodeTimeoutRef.current);
        }

        geocodeTimeoutRef.current = setTimeout(async () => {
            const { latitude, longitude } = newRegion;
            console.log("[PIN MOVE] Consultando dirección en:", { latitude, longitude, activeAddressTab });
            const parsed = await reverseGeocodeAddress(latitude, longitude);
            console.log("[PIN MOVE] Resultado parseado:", parsed);
            const fallbackAddr =
                parsed.formattedAddress || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

            if (activeAddressTab === "desde") {
                skipNextRegionChangeRef.current = true;
                setUserLocation({
                    latitude,
                    longitude,
                    address: fallbackAddr,
                });
                setOriginDetails({
                    callePrincipal: parsed.callePrincipal || fallbackAddr,
                    calleSecundaria: parsed.calleSecundaria || "",
                    barrio: parsed.barrio || "",
                    referencia: parsed.referencia || "",
                });
            } else {
                skipNextRegionChangeRef.current = true;
                setDestinationLocation({
                    latitude,
                    longitude,
                    address: fallbackAddr,
                });
                setDestinationDetails({
                    callePrincipal: parsed.callePrincipal || fallbackAddr,
                    calleSecundaria: parsed.calleSecundaria || "",
                    barrio: parsed.barrio || "",
                    referencia: parsed.referencia || "",
                });
            }
        }, 450);
    };

    // console.log("[MAP] Render check:", { loading, userLatitude, userLongitude, error });

    if (loading || !userLatitude || !userLongitude) {
        return (
            <View className="flex justify-center items-center w-full h-full">
                <ActivityIndicator size="small" color="#000" />
            </View>
        );
    }

    if (error) {
        return (
            <View className="flex justify-center items-center w-full h-full">
                <Text>Error: {error}</Text>
            </View>
        );
    }
    
    return (
        <View className="w-full h-full">
            <MapView
                ref={mapRef}
                provider={PROVIDER_DEFAULT}
                style={{ width: "100%", height }}
                tintColor="black"
                mapType="standard"
                showsPointsOfInterests={false}
                initialRegion={region}
                showsUserLocation={true}
                onUserLocationChange={() => {}}
                onRegionChangeComplete={handleRegionChangeComplete}
                userInterfaceStyle="light"
            >
                {markers.map((marker) => {
                    const isSelected = selectedDriver === marker.id_conductor;
                    return (
                        <Marker
                            key={marker.id_conductor}
                            coordinate={{
                                latitude: marker.latitud,
                                longitude: marker.longitud,
                            }}
                            title={marker.title}
                        >
                            <Image
                                source={isSelected ? icons.selectedMarker : icons.marker}
                                style={{
                                    width: isSelected ? 42 : 36,
                                    height: isSelected ? 42 : 36,
                                }}
                                resizeMode="contain"
                            />
                        </Marker>
                    );
                })}

                {destinationLatitude && destinationLongitude && (
                    <>
                        {!showCenterPin && (
                            <Marker
                                key="destination"
                                coordinate={{
                                    latitude: destinationLatitude,
                                    longitude: destinationLongitude,
                                }}
                                title="Destination"
                            >
                                <Image
                                    source={icons.pin}
                                    style={{ width: 36, height: 36 }}
                                    resizeMode="contain"
                                />
                            </Marker>
                        )}

                        {routeCoordinates.length > 0 && (
                            <Polyline
                                coordinates={routeCoordinates}
                                strokeColor="#0286ff"
                                strokeWidth={3}
                            />
                        )}
                    </>
                )}
            </MapView>

            {showCenterPin && (
                <View
                    pointerEvents="none"
                    style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        height,
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <View
                        style={{
                            transform: [{ translateY: -18 }],
                            alignItems: "center",
                        }}
                    >
                        <Image
                            source={icons.pin}
                            style={{ width: 38, height: 38 }}
                            resizeMode="contain"
                        />
                        <View
                            style={{
                                width: 8,
                                height: 8,
                                borderRadius: 4,
                                backgroundColor: "rgba(0, 0, 0, 0.35)",
                                marginTop: -2,
                            }}
                        />
                    </View>
                </View>
            )}
        </View>
    );
};

export default Map;