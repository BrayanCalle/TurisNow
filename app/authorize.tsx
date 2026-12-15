import React from "react";
import { View, ActivityIndicator, Text } from "react-native";

export default function FacebookAuthorizeRedirect() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <ActivityIndicator size="large" color="#11314a" />
      <Text className="mt-4 text-base text-neutral-600">
        Verificando tu cuenta...
      </Text>
    </View>
  );
}