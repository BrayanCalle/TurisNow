import React, { useState } from 'react';
import { View, Text, Image, Alert, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { router, Link } from 'expo-router';
import { images } from "@/constants";
import { Ionicons } from '@expo/vector-icons';
import InputField from '@/components/InputField';
import CustomButton from '@/components/CustomButton';
import { loginUser } from '@/services/userService';
import { useAuthStore } from '@/store';
import GoogleOAut from "@/components/OAuth";
import FacebookOAuth from "@/components/FacebookOAuth";

export default function SignIn() {
  const setUserInfo = useAuthStore((state) => state.setUserInfo);
  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSignInPress = async () => {
    if (!form.email || !form.password) {
      Alert.alert('Error', 'Por favor ingresa correo y contraseña');
      return;
    }

    try {
      setLoading(true);
      const result = await loginUser(form.email, form.password);

      if (result.success) {
        setUserInfo(result.data);
        router.replace('/(root)/(tabs)/home');
      } else {
        Alert.alert('Error de acceso', result.error || 'Credenciales inválidas');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Ocurrió un error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-white"
    >
        <ScrollView className="flex-1 bg-white">
          <View className="relative w-full d-flex h-[300px] flex-col bg-[#11314a]">
            <View className='flex-1 items-center justify-center'>
              <Image source={images.loginturisnow} className="z-0 w-full h-[180px] w-[250px]"/>
            </View>
          </View>
          <View 
            className="flex-1 bg-white"
            style={{ flexGrow: 1, justifyContent: 'center', padding: 20, paddingBottom: 40, marginTop:0, }}
          >
            <Text className="text-2xl font-bold text-primary-500 text-center mb-4 mt-10 ">Iniciar Sesión</Text>

            {/* <InputField
              label="Correo electrónico"
              placeholder="Ingresa tu correo"
              className='text-primary-500'
              value={form.email}
              onChangeText={(value) => setForm({ ...form, email: value })}
            />

            <View className="w-full">
              <View className="flex-row items-end justify-between w-full">
                <View className="w-[86%]">
                  <InputField
                    label="Contraseña"
                    placeholder="Ingresa tu contraseña"
                    secureTextEntry={!showPassword}
                    value={form.password}
                    onChangeText={(value) => setForm({ ...form, password: value })}
                  />
                </View>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setShowPassword(!showPassword)}
                  className="w-[12%] h-[60px] rounded-2xl items-center justify-center mb-1"
                >
                  <Ionicons
                    name={showPassword ? "eye-off" : "eye"}
                    size={22}
                    color="#737373"
                  />
                </TouchableOpacity>
            </View>
          </View> */}

          {/* <Link href="/(auth)/forgot-password" style={{ alignSelf: 'flex-end' }} className="my-2">
            <Text className="text-xs font-JakartaSemiBold text-primary-500">¿Olvidaste tu contraseña?</Text>
          </Link> */}

          {/* <CustomButton
            title="Iniciar Sesión"
            onPress={onSignInPress}
            className="mt-4"
            disabled={loading}
          />
          <View className="flex flex-row justify-center items-center mt-4 gap-x-3">
            <View className="flex-1 h-[1px] bg-neutral-200" />
            <Text className="text-sm font-JakartaMedium text-neutral-400">O continúa con</Text>
            <View className="flex-1 h-[1px] bg-neutral-200" />
          </View> */}
          <GoogleOAut
            onRequireComplete={(userData) => {
              router.push({
                pathname: "/(auth)/sign-up",
                params: {
                  nombres: userData?.nombres || "",
                  apellidos: userData?.apellidos || "",
                  email: userData?.email || "",
                  foto: userData?.foto || "",
                },
              });
            }}
            onSuccess={() => {
              router.replace("/(root)/(tabs)/home");
            }} 
          />
          <FacebookOAuth />

          {/* <Link href="/(auth)/sign-up" className="text-center mt-5 text-neutral-500">
            ¿No tienes una cuenta? <Text className="text-primary-500 font-JakartaBold">Regístrate</Text>
          </Link> */}
          {/* <Link href="/(auth)/sign-up" className="text-center mt-5 text-neutral-500">
            ¿Eres Conductor? <Text className="text-primary-500 font-JakartaBold">Regístro Conductor</Text>
          </Link> */}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}