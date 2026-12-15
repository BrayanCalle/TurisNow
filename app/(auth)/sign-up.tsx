import { useState } from "react";
import { Link, router, useLocalSearchParams } from "expo-router";
import { icons, images } from "@/constants";
import InputField from "@/components/InputField";
import ReactNativeModal from "react-native-modal";
import CustomButton from "@/components/CustomButton";
import { Alert, Image, ScrollView, Text, View, TouchableOpacity, KeyboardAvoidingView, Platform, Linking } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { registerUser } from "@/services/userService";
import { useAuthStore } from "@/store";
import Checkbox from "expo-checkbox";

const SignUp = () => {
  const setUserInfo = useAuthStore((state) => state.setUserInfo);
  const params = useLocalSearchParams<{
    nombres?: string;
    apellidos?: string;
    email?: string;
    foto?: string;
  }>();
  const [showSuccessModal, setshowSuccessModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedContract, setAcceptedContract] = useState(false);

  const [form, setForm] = useState({
    nombres: params.nombres || '',
    apellidos: params.apellidos || '',
    correo: params.email || '',
    password: '',
    telefono: '',
    cedula: '',
    foto: params.foto || '',
  });

  const handlePickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert("Permiso denegado", "Se requieren permisos para acceder a tus fotos y seleccionar una imagen de perfil.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const selectedImageUri = result.assets[0].uri;
      setForm({ ...form, foto: selectedImageUri });
    }
  };

  const onSignUpPress = async () => {
    if (!acceptedContract) {
      Alert.alert(
        "Aceptación requerida",
        "Debes aceptar el Contrato Cliente para crear tu cuenta."
      );
      return;
    }

    if (!form.nombres || !form.apellidos || !form.correo || !form.password) {
      Alert.alert("Error", "Por favor completa Nombre, Apellido, Correo y Contraseña");
      return;
    }

    try {
      setLoading(true);

      const result = await registerUser({
        nombres: form.nombres,
        apellidos: form.apellidos,
        correo: form.correo,
        password: form.password,
        telefono: form.telefono,
        cedula: form.cedula,
        foto: form.foto, 
      });

      if (result.success) {
        setUserInfo(result.data);
        setshowSuccessModal(true);
      } else {
        Alert.alert("Error de Registro", result.error || "No se pudo crear la cuenta");
      }
    } catch (err: any) {
      console.error(err);
      Alert.alert("Error", "Ocurrió un error inesperado al registrarse");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 bg-white"
    >
      <ScrollView 
        className="flex-1 bg-white"
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 bg-white">
          <View className="relative w-full d-flex h-[18%] flex-col bg-[#11314a]">
            <View className='flex-1 items-center justify-center'>
              <Image source={images.loginturisnow} className="z-0 w-full h-[210px] w-[250px]"/>
            </View>
          </View>
          <View className="p-5">
            <Text className="text-2xl text-primary-500 font-JakartaSemiBold pb-2 text-center">Crea tu Cuenta</Text>
            <InputField
              label="Nombre"
              placeholder="Ingresa tu nombre"
              icon={icons.person}
              value={form.nombres}
              labelStyle="text-primary-500"
              inputStyle="text-primary-500"
              onChangeText={(value) => setForm({ ...form, nombres: value })}
            />
            <InputField
              label="Apellido"
              placeholder="Ingresa tu apellido"
              icon={icons.person}
              value={form.apellidos}
              labelStyle="text-primary-500"
              inputStyle="text-primary-500"
              onChangeText={(value) => setForm({ ...form, apellidos: value })}
            />
            <InputField
              label="Correo electrónico"
              placeholder="Ingresa tu correo"
              icon={icons.email}
              value={form.correo}
              labelStyle="text-primary-500"
              inputStyle="text-primary-500"
              onChangeText={(value) => setForm({ ...form, correo: value })}
            />

            <View className="w-full">
              <View className="flex-row items-end justify-between w-full">
                <View className="w-[86%]">
                  <InputField
                    label="Contraseña"
                    placeholder="Ingresa tu contraseña"
                    secureTextEntry={!showPassword}
                    value={form.password}
                    labelStyle="text-primary-500"
                    inputStyle="text-primary-500"
                    onChangeText={(value) => setForm({ ...form, password: value })}
                  />
                </View>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setShowPassword(!showPassword)}
                  className="w-[12%] h-[50px] bg-neutral-100 rounded-2xl items-center justify-center border border-neutral-200 mb-1"
                >
                  <Ionicons
                    name={showPassword ? "eye-off" : "eye"}
                    size={22}
                    color="#737373"
                  />
                </TouchableOpacity>
              </View>
            </View>

            <InputField
              label="Teléfono"
              placeholder="Ingresa tu teléfono"
              icon={icons.point}
              value={form.telefono}
              labelStyle="text-primary-500"
              inputStyle="text-primary-500"
              onChangeText={(value) => setForm({ ...form, telefono: value })}
            />
            <InputField
              label="Cédula"
              placeholder="Ingresa tu número de cédula"
              icon={icons.list}
              value={form.cedula}
              labelStyle="text-primary-500"
              inputStyle="text-primary-500"
              onChangeText={(value) => setForm({ ...form, cedula: value })}
            />

            <View className="mt-3 mb-2">
              <Text className="text-xs font-JakartaBold text-primary-500 uppercase mb-2">
                Foto de Perfil (Opcional)
              </Text>
              <TouchableOpacity 
                onPress={handlePickImage}
                className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-2xl p-3.5"
              >
                <View className="w-12 h-12 rounded-full bg-neutral-200 overflow-hidden items-center justify-center mr-4">
                  {form.foto ? (
                    <Image source={{ uri: form.foto }} className="w-full h-full" />
                  ) : (
                    <Ionicons name="camera" size={24} color="#737373" />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-JakartaBold text-primary-500">
                    {form.foto ? "¡Foto seleccionada!" : "Subir desde la galería"}
                  </Text>
                  <Text className="text-xs text-neutral-400 font-JakartaMedium">
                    {form.foto ? "Toca para cambiar la imagen" : "Pulsa para conceder permisos y elegir"}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#A3A3A3" />
              </TouchableOpacity>
            </View>

            <View className="flex-row items-center mt-4 mb-1">
              <Checkbox
                value={acceptedContract}
                onValueChange={setAcceptedContract}
                color={acceptedContract ? "#000000" : "#A3A3A3"}
                style={{ width: 20, height: 20 }}
              />

              <Text className="text-sm text-neutral-600 ml-2">
                Acepto{" "}
                <Text
                  className="font-JakartaBold text-primary-500 underline"
                  onPress={() =>
                    Linking.openURL("https://tourisnow.com/contrato-cliente")
                  }
                >
                  Contrato Cliente
                </Text>
              </Text>
            </View>

            <CustomButton
              title="Registrarse"
              onPress={onSignUpPress}
              className="mt-6"
              disabled={loading}
            />

            <Link
              href="/(auth)/sign-in"
              className="text-lg text-center text-general-200 mt-6 mb-4"
            >
              <Text>¿Ya tienes una cuenta?{" "}</Text>
              <Text className="text-primary-500">Inicia Sesión</Text>
            </Link>
          </View>

          <ReactNativeModal isVisible={showSuccessModal}>
            <View className="bg-white px-7 py-9 rounded-2xl min-h-[300px]">
              <Image
                source={images.check}
                className="w-[110px] h-[110px] mx-auto my-5"
              />
              <Text className="text-3xl font-JakartaBold text-center">
                ¡Cuenta creada!
              </Text>
              <Text className="text-base text-gray-400 font-Jakarta text-center mt-2">
                Te has registrado correctamente en TurisNow.
              </Text>

              <CustomButton
                title="Continuar al Inicio"
                onPress={() => {
                  setshowSuccessModal(false);
                  router.replace("/(root)/(tabs)/home");
                }}
                className="mt-5"
              />
            </View>
          </ReactNativeModal>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default SignUp;