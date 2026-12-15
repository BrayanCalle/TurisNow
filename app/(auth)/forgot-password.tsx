import React, { useState } from 'react';
import { View, Text, Alert, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { router, Stack } from 'expo-router';
import InputField from '@/components/InputField';
import CustomButton from '@/components/CustomButton';
import { requestPasswordReset, verifyAndResetPassword } from '@/services/userService';
import { Ionicons } from '@expo/vector-icons';

export default function ForgotPassword() {
  const [step, setStep] = useState<1 | 2>(1);
  const [correo, setCorreo] = useState('');
  const [codigo, setCodigo] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRequestCode = async () => {
    if (!correo) {
      Alert.alert('Error', 'Por favor ingresa tu correo electrónico.');
      return;
    }

    try {
      setLoading(true);
      const result = await requestPasswordReset(correo);

      if (result.success) {
        Alert.alert('¡Código enviado!', 'Revisa tu bandeja de entrada para obtener el código de verificación.');
        setStep(2);
      } else {
        Alert.alert('Error', result.error || 'No se pudo enviar el correo.');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Ocurrió un error inesperado.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndReset = async () => {
    if (!codigo || !nuevaPassword) {
      Alert.alert('Error', 'Por favor ingresa el código y la nueva contraseña.');
      return;
    }

    try {
      setLoading(true);
      const result = await verifyAndResetPassword(correo, codigo, nuevaPassword);

      if (result.success) {
        Alert.alert('¡Éxito!', 'Tu contraseña ha sido actualizada correctamente.', [
          { text: 'Iniciar Sesión', onPress: () => router.replace('/(auth)/sign-in') }
        ]);
      } else {
        Alert.alert('Error', result.error || 'El código es inválido o ha expirado.');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Ocurrió un error inesperado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 bg-white"
      >
        <ScrollView 
          className="flex-1 bg-white"
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24, paddingBottom: 50 }}
          showsVerticalScrollIndicator={false}
        >
          <Text className="text-3xl font-JakartaBold text-neutral-900 mb-2">Recuperar Contraseña</Text>
          
          {step === 1 ? (
            <>
              <Text className="text-sm font-JakartaMedium text-neutral-500 mb-6">
                Ingresa tu correo registrado y te enviaremos un código de verificación de 6 dígitos.
              </Text>

              <InputField
                label="Correo electrónico"
                placeholder="Ingresa tu correo"
                value={correo}
                onChangeText={setCorreo}
              />

              <CustomButton
                title={loading ? "Enviando código..." : "Enviar Código"}
                onPress={handleRequestCode}
                className="mt-6"
                disabled={loading}
              />
            </>
          ) : (
            <>
              <Text className="text-sm font-JakartaMedium text-neutral-500 mb-6">
                Hemos enviado un código a <Text className="font-JakartaBold text-black">{correo}</Text>. Ingrésalo junto con tu nueva contraseña.
              </Text>

              <InputField
                label="Código de Verificación (6 dígitos)"
                placeholder="Ej: 482910"
                value={codigo}
                onChangeText={setCodigo}
                keyboardType="numeric"
              />

              <View className="w-full mt-2">
                <View className="flex-row items-end justify-between w-full">
                  <View className="w-[86%]">
                    <InputField
                      label="Nueva Contraseña"
                      placeholder="Ingresa tu nueva contraseña"
                      secureTextEntry={!showPassword}
                      value={nuevaPassword}
                      onChangeText={setNuevaPassword}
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
              </View>

              <CustomButton
                title={loading ? "Actualizando..." : "Cambiar Contraseña"}
                onPress={handleVerifyAndReset}
                className="mt-6"
                disabled={loading}
              />

              <TouchableOpacity 
                onPress={() => setStep(1)}
                className="mt-4 items-center"
              >
                <Text className="text-sm font-JakartaSemiBold text-primary-500">¿No recibiste el código? Reintentar</Text>
              </TouchableOpacity>
            </>
          )}

          <CustomButton
            title="Volver al Inicio de Sesión"
            onPress={() => router.back()}
            className="mt-3 bg-neutral-100"
            textVariant="primary"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}