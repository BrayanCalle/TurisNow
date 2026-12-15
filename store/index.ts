import { AddressDetails, DriverStore, LocationStore, MarkerData } from "@/types/type";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const emptyAddressDetails = (): AddressDetails => ({
  callePrincipal: "",
  calleSecundaria: "",
  barrio: "",
  referencia: "",
});

export const useLocationStore = create<LocationStore>((set) => ({
  userAddress: null,
  userLatitude: null,
  userLongitude: null,
  destinationAddress: null,
  destinationLatitude: null,
  destinationLongitude: null,
  activeAddressTab: "desde",
  originDetails: emptyAddressDetails(),
  destinationDetails: emptyAddressDetails(),

  setActiveAddressTab: (tab) => set(() => ({ activeAddressTab: tab })),

  setUserLocation: ({ latitude, longitude, address }) => {
    set((state) => ({
      userLatitude: latitude,
      userLongitude: longitude,
      userAddress: address,
      originDetails: {
        ...state.originDetails,
        callePrincipal: address || state.originDetails.callePrincipal || "",
      },
    }));
  },

  setDestinationLocation: ({ latitude, longitude, address }) => {
    set((state) => ({
      destinationLatitude: latitude,
      destinationLongitude: longitude,
      destinationAddress: address,
      destinationDetails: {
        ...state.destinationDetails,
        callePrincipal: address || state.destinationDetails.callePrincipal || "",
      },
    }));
  },

  setOriginDetails: (details) =>
    set((state) => ({
      originDetails: { ...state.originDetails, ...details },
    })),

  setDestinationDetails: (details) =>
    set((state) => ({
      destinationDetails: { ...state.destinationDetails, ...details },
    })),

  // En LocationStore (ajusta la interfaz en @/types/type si TypeScript lo exige)
  clearDestination: () =>
    set((state) => ({
      destinationAddress: null,
      destinationLatitude: null,
      destinationLongitude: null,
      destinationDetails: emptyAddressDetails(),
      originDetails: {
        ...state.originDetails,
        calleSecundaria: "",
        barrio: "",
        referencia: "",
      },
    })),
}));

export const useDriverStore = create<DriverStore>((set) => ({
  drivers: [] as MarkerData[],
  selectedDriver: null,
  setSelectedDriver: (driverId: number | null) => set(() => ({ selectedDriver: driverId })),
  setDrivers: (drivers: MarkerData[]) => set(() => ({ drivers })),
  clearSelectedDriver: () => set(() => ({ selectedDriver: null })),
}));

interface AuthState {
  userInfo: {
    id_usuario: number;
    nombres: string;
    apellidos: string;
    correo: string;
    email: string;
    id_rol: number;
    telefono?: string;
    foto?: string;
    cedula?: string;
  } | null;
  setUserInfo: (user: any) => void;
  clearUserInfo: () => void;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      userInfo: null,
      setUserInfo: (user) => set({ userInfo: user }),
      clearUserInfo: () => set({ userInfo: null }),
      _hasHydrated: false,
      setHasHydrated: (state) => set({ _hasHydrated: state }),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);