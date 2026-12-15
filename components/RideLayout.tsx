import { icons } from "@/constants";
import { router } from "expo-router";
import { Image, Keyboard, Platform, Text, TouchableOpacity, View, BackHandler } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Map from "@/components/Map";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { useEffect, useRef } from "react";

const RideLayout = ({
  title,
  children,
  snapPoints,
  backgroundCard,
  showCenterPin = false,
}: {
  title?: string;
  children: React.ReactNode;
  snapPoints?: string[];
  backgroundCard?: string;
  showCenterPin?: boolean;
}) => {
  const bottomsheetRef = useRef<BottomSheet>(null);
  const resolvedSnapPoints = snapPoints || ["54%", "94%"];
  const initialSheetPercent = parseInt(resolvedSnapPoints[0], 10) || 54;
  const dynamicMapHeight = `${Math.min(100, 100 - initialSheetPercent + 0)}%` as const;

  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
  
    const showSub = Keyboard.addListener(showEvent, () => {
      bottomsheetRef.current?.snapToIndex(resolvedSnapPoints.length - 1);
    });
  
    const hideSub = Keyboard.addListener(hideEvent, () => {
      Keyboard.dismiss(); // Fuerza a soltar cualquier foco colgado en los inputs
      bottomsheetRef.current?.snapToIndex(0);
    });
  
    const backHandler = BackHandler.addEventListener("hardwareBackPress", () => {
      // Si el sheet está expandido (por ejemplo por el teclado), lo baja y limpia foco
      bottomsheetRef.current?.snapToIndex(0);
      Keyboard.dismiss();
      return false; // Deja que el flujo normal continúe si corresponde
    });
  
    return () => {
      showSub.remove();
      hideSub.remove();
      backHandler.remove();
    };
  }, [resolvedSnapPoints.length]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(root)/(tabs)/home");
    }
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View className="flex-1 bg-white">
        <View className="flex-1">
          <View className="absolute z-10 top-16 flex-row items-center px-5">
            <TouchableOpacity onPress={handleBack}>
              <View className="w-10 h-10 bg-white rounded-full items-center justify-center shadow-md">
                <Image
                  source={icons.backArrow}
                  resizeMode="contain"
                  className="w-6 h-6"
                />
              </View>
            </TouchableOpacity>
            {title ? (
              <Text className="text-xl font-JakartaSemiBold ml-5">
                {title}
              </Text>
            ) : null}
          </View>
          <Map height={dynamicMapHeight } showCenterPin={showCenterPin} />
        </View>

        <BottomSheet
          ref={bottomsheetRef}
          snapPoints={resolvedSnapPoints}
          index={0}
          enableDynamicSizing={false}
          backgroundStyle={{
            backgroundColor: backgroundCard || "#fff",
            borderRadius: 28,
          }}
          handleIndicatorStyle={{
            backgroundColor: "#D4D4D4",
            width: 40,
          }}
        >
          <BottomSheetView
            style={{
              flex: 1,
              paddingHorizontal: 20,
              paddingTop: 10,
            }}
          >
            {children}
          </BottomSheetView>
        </BottomSheet>
      </View>
    </GestureHandlerRootView>
  );
};

export default RideLayout;