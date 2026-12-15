import { Tabs } from "expo-router";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type TabIconProps = {
  focused: boolean;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconFocused: keyof typeof Ionicons.glyphMap;
};

const TabIcon = ({ focused, label, icon, iconFocused }: TabIconProps) => (
  <View
    className={`min-w-[115px] items-center justify-center rounded-full px-2 py-1.5 ${
      focused ? "bg-neutral-100" : "bg-transparent"
    }`}
  >
    <Ionicons
      name={focused ? iconFocused : icon}
      size={22}
      color={focused ? "#11314a" : "#737373"}
    />
    <Text
      numberOfLines={1}
      className={`mt-0.5 text-xs ${
        focused ? "font-JakartaBold text-primary-500" : "font-JakartaMedium text-neutral-500"
      }`}
    >
      {label}
    </Text>
  </View>
);

const Layout = () => {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      initialRouteName="home"
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: "#000000",
        tabBarInactiveTintColor: "#737373",
        tabBarItemStyle: {
          height: 72,
          alignItems: "center",
          justifyContent: "center",
        },
        tabBarIconStyle: {
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
        },
        tabBarStyle: {
          position: "absolute",
          backgroundColor: "#FFFFFF",
          borderRadius: 999,
          marginHorizontal: 20,
          // Si tiene botones físicos (J7 Pro), insets.bottom es 0 -> queda en 20.
          // Si tiene barra en pantalla (A70), suma la altura de la barra del sistema + 12px de margen.
          bottom: insets.bottom > 0 ? insets.bottom + 12 : 20,
          height: 72,
          borderTopWidth: 0,
          paddingTop: 0,
          paddingBottom: 0,
          paddingHorizontal: 8,
          elevation: 12,
          shadowColor: "#A3A3A3",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.25,
          shadowRadius: 16,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Inicio",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              label="Inicio"
              icon="home-outline"
              iconFocused="home"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="rides"
        options={{
          title: "Actividades",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              label="Actividades"
              icon="document-text-outline"
              iconFocused="document-text"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Perfil",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              label="Perfil"
              icon="person-outline"
              iconFocused="person"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
};

export default Layout;