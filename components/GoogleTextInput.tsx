import React, { useEffect, useRef, useState } from "react";
import {
  View,
  TextInput,
  Image,
  FlatList,
  Text,
  Pressable,
} from "react-native";
import { icons } from "@/constants";
import { GoogleInputProps } from "@/types/type";

const googlePlacesApiKey = process.env.EXPO_PUBLIC_GOOGLE_API_KEY || "";
const BASE_PLACES_URL = "https://places.googleapis.com/v1";

// Función auxiliar por si un punto no tiene displayName y cae en formattedAddress
const stripPlusCode = (text: string) =>
  text.replace(/^[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3}[,\s]*/i, "").trim();

export const GoogleTextInput = ({
  icon,
  initialLocation,
  containerStyle,
  textInputBackgroundColor,
  handlePress,
  placeholder,
}: GoogleInputProps & { placeholder?: string }) => {
  const [queryText, setQueryText] = useState(initialLocation || "");
  const [predictions, setPredictions] = useState<any[]>([]);
  const debounceTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setQueryText(initialLocation || "");
  }, [initialLocation]);

  useEffect(() => {
    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, []);

  const searchPlaces = async (text: string) => {
    if (text.length < 3) {
      setPredictions([]);
      return;
    }

    try {
      const response = await fetch(`${BASE_PLACES_URL}/places:autocomplete`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": googlePlacesApiKey,
        },
        body: JSON.stringify({
          input: text,
          languageCode: "es",
          includedRegionCodes: ["EC"],
        }),
      });

      const data = await response.json();

      if (data.error) {
        console.log("ERROR REAL DE GOOGLE:", JSON.stringify(data.error, null, 2));
        setPredictions([]);
        return;
      }

      setPredictions(data.suggestions || []);
    } catch (err) {
      console.log("ERROR DE RED:", err);
    }
  };

  const handleTextChange = (text: string) => {
    setQueryText(text);

    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    if (text.length < 3) {
      setPredictions([]);
      return;
    }

    debounceTimeout.current = setTimeout(() => {
      searchPlaces(text);
    }, 300);
  };

  const handleSelectPlace = async (placeId: string, fallbackName: string) => {
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }
    setQueryText(fallbackName);
    setPredictions([]);

    try {
      const response = await fetch(`${BASE_PLACES_URL}/places/${placeId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": googlePlacesApiKey,
          // 1. Pedimos displayName en el FieldMask
          "X-Goog-FieldMask": "location,displayName,formattedAddress",
        },
      });

      const details = await response.json();

      if (details?.location) {
        // 2. Priorizamos displayName.text sobre formattedAddress
        const finalAddress =
          details.displayName?.text ||
          fallbackName ||
          stripPlusCode(details.formattedAddress || "");

        setQueryText(finalAddress);

        handlePress({
          latitude: details.location.latitude,
          longitude: details.location.longitude,
          address: finalAddress,
        });
      } else {
        console.log("ERROR DETALLES:", JSON.stringify(details, null, 2));
      }
    } catch (err) {
      console.log("ERROR FETCH DETALLES:", err);
    }
  };

  return (
    <View
      className={`flex flex-col justify-center rounded-xl ${containerStyle}`}
      style={{
        position: "relative",
        zIndex: 1000,
        elevation: 1000,
        overflow: "visible",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          borderRadius: 20,
          marginHorizontal: 10,
          backgroundColor: textInputBackgroundColor || "white",
          paddingHorizontal: 10,
        }}
      >
        <View className="justify-center items-center w-6 h-6 mr-2">
          <Image
            source={icon ? icon : icons.search}
            className="w-6 h-6"
            resizeMode="contain"
          />
        </View>

        <TextInput
          value={queryText}
          onChangeText={handleTextChange}
          placeholder={placeholder || "¿A dónde quieres ir?"}
          placeholderTextColor="#A3A3A3"
          style={{
            flex: 1,
            fontSize: 16,
            fontWeight: "600",
            paddingVertical: 10,
            color: "#11314a",
          }}
        />
      </View>

      {predictions.length > 0 && (
        <View
          pointerEvents="box-none"
          style={{
            position: "absolute",
            top: 52,
            left: 10,
            right: 10,
            zIndex: 2000,
            elevation: 2000,
          }}
        >
          <View
            style={{
              backgroundColor: textInputBackgroundColor || "white",
              borderRadius: 12,
              maxHeight: 250,
              elevation: 15,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.15,
              shadowRadius: 8,
              overflow: "hidden",
            }}
          >
            <FlatList
              data={predictions}
              nestedScrollEnabled
              keyboardShouldPersistTaps="always"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
              keyExtractor={(item, idx) =>
                item.placePrediction?.placeId || String(idx)
              }
              renderItem={({ item }) => {
                const prediction = item.placePrediction;
                if (!prediction) return null;

                // 3. Usamos mainText (nombre del lugar/calle) y secondaryText (ciudad/sector)
                const mainText =
                  prediction.structuredFormat?.mainText?.text ||
                  stripPlusCode(prediction.text?.text || "");
                const secondaryText =
                  prediction.structuredFormat?.secondaryText?.text || "";

                return (
                  <Pressable
                    onPress={() =>
                      handleSelectPlace(prediction.placeId, mainText)
                    }
                    android_ripple={{ color: "#e5e5e5" }}
                    style={{
                      width: "100%",
                      minHeight: 56,
                      paddingHorizontal: 16,
                      paddingVertical: 12,
                      justifyContent: "center",
                      backgroundColor: textInputBackgroundColor || "white",
                      borderBottomWidth: 0.5,
                      borderBottomColor: "#e5e5e5",
                    }}
                  >
                    <Text
                      style={{
                        color: "#000",
                        fontSize: 14,
                        fontWeight: "600",
                        lineHeight: 20,
                      }}
                      numberOfLines={1}
                    >
                      {mainText}
                    </Text>
                    {!!secondaryText && (
                      <Text
                        style={{
                          color: "#737373",
                          fontSize: 12,
                          marginTop: 2,
                        }}
                        numberOfLines={1}
                      >
                        {secondaryText}
                      </Text>
                    )}
                  </Pressable>
                );
              }}
            />
          </View>
        </View>
      )}
    </View>
  );
};

export default GoogleTextInput;
