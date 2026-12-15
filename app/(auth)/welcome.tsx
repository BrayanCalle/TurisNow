import { router } from "expo-router";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Swiper from "react-native-swiper";
import { useRef, useState } from "react";
import { onboarding } from "@/constants";
import CustomButton from "@/components/CustomButton";

const Onboarding = () => {
    const swiperRef = useRef<Swiper>(null); 
    const [activeIndex, setactiveIndex] = useState(0);
    const isLastSlide = activeIndex === onboarding.length - 1;

    return(
        <SafeAreaView className="flex-1 items-center justify-between bg-white">
            <TouchableOpacity
                onPress={() => {
                    router.replace("/(auth)/sign-in");
                }}
                className="w-full flex justify-end items-end p-5"
            >
                <Text className="text-black text-base font-JakartaBold">Omitir</Text>
            </TouchableOpacity>

            <Swiper 
                ref={swiperRef}
                loop={false}
                dot={<View className="w-[32px] h-[4px] mx-1 bg-[#E2E8F0] rounded-full"/>}
                activeDot={<View className="w-[32px] h-[4px] mx-1 bg-[#11314a] rounded-full"/>}
                onIndexChanged={(index) => setactiveIndex(index)}
            >
                {onboarding.map((item) => (
                    <View key={item.id} className="flex-1 items-center justify-center px-5 py-2">
                        <Image 
                            source={item.image}
                            className="w-full h-[300px]"
                            resizeMode="contain"
                        />
                        <View className="w-full mt-6 px-4">
                            <Text className="text-black text-2xl font-bold text-center">{item.title}</Text>
                        </View>
                        <Text className="text-base font-JakartaSemiBold text-center text-[#858585] px-6 mt-3">
                            {item.description}
                        </Text>
                    </View>
                ))}
            </Swiper>

            <View className="w-full px-5 pb-2">
                <CustomButton 
                    title={isLastSlide ? "Comenzar" : "Siguiente"}
                    onPress={() => isLastSlide 
                        ? router.replace('/(auth)/sign-in') 
                        : swiperRef.current?.scrollBy(1)} 
                    className="w-full my-3" 
                />
            </View>
        </SafeAreaView>
    );
};

export default Onboarding;