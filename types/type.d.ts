import { TextInputProps, TouchableOpacityProps } from "react-native";

export interface Vehiculo {
    id_vehiculo: number;
    id_conductor: number;
    placa?: string;
    marca?: string;
    modelo?: string;
    color?: string;
    anio?: number;
    estado?: string;
}

declare interface Driver {
    id_conductor: number;
    id_usuario: number;
    licencia?: string;
    categoria?: string;
    vence_licencia?: string;
    disponible?: boolean | number;
    latitud: number;
    longitud: number;
    rating: number | string;
    saldo?: number;
    // Datos de la tabla 'usuarios' (al hacer el JOIN)
    nombres: string;
    apellidos: string;
    foto: string;
    // Datos de la tabla 'vehiculos' (al hacer el JOIN o si vienen planos)
    vehiculo?: Vehiculo;
    placa?: string;
    marca?: string;
    modelo?: string;
    color?: string;
}

// MarkerData hereda todo lo del conductor y añade los atributos de control del mapa
declare interface MarkerData extends Driver {
    time?: number;
    price?: string;
    title: string;
    profile_image_url?: string;
}

declare interface MapProps {
    destinationLatitude?: number;
    destinationLongitude?: number;
    onDriverTimesCalculated?: (driversWithTimes: MarkerData[]) => void;
    selectedDriver?: number | null;
    onMapReady?: () => void;
}

declare interface Ride {
    id_viaje: string;
    origen: string;
    destino: string;
    lat_origen: number;
    lng_origen: number;
    lat_destino: number;
    lng_destino: number;
    tiempo_estimado: number;
    tarifa_estimada: number;
    tarifa_final?: number;
    tipo_pago: string;
    estado: string;
    id_conductor: number;
    correo: string;
    fecha_solicitud: string;
    conductor: {
        id_conductor: number;
        nombres: string;
        apellidos: string;
        foto: string;
        carro_foto?: string;
        asientos: number;
        rating: number;
    } | null;
}

declare interface ButtonProps extends TouchableOpacityProps {
    title: string;
    bgVariant?: "primary" | "secondary" | "danger" | "outline" | "success";
    textVariant?: "primary" | "default" | "secondary" | "danger" | "success";
    IconLeft?: React.ComponentType<any>;
    IconRight?: React.ComponentType<any>;
    className?: string;
}

declare interface GoogleInputProps {
    icon?: string | ImageSourcePropType | number;
    initialLocation?: string;
    containerStyle?: string;
    textInputBackgroundColor?: string;
    handlePress: ({
                      latitude,
                      longitude,
                      address,
                  }: {
        latitude: number;
        longitude: number;
        address: string;
    }) => void;
}

declare interface InputFieldProps extends TextInputProps {
    label: string;
    icon?: any;
    secureTextEntry?: boolean;
    labelStyle?: string;
    containerStyle?: string;
    inputStyle?: string;
    iconStyle?: string;
    className?: string;
}

declare interface PaymentProps {
    fullName: string;
    email: string;
    amount: string;
    driverId: number;
    rideTime: number;
}

declare interface AddressDetails {
    callePrincipal: string;
    calleSecundaria: string;
    barrio: string;
    referencia: string;
}

declare interface LocationStore {
    userLatitude: number | null;
    userLongitude: number | null;
    userAddress: string | null;
    destinationLatitude: number | null;
    destinationLongitude: number | null;
    destinationAddress: string | null;
    originDetails: AddressDetails;
    destinationDetails: AddressDetails;
    activeAddressTab: ActiveAddressTab;
    setActiveAddressTab: (tab: ActiveAddressTab) => void;
    setUserLocation: ({
                          latitude,
                          longitude,
                          address,
                      }: {
        latitude: number;
        longitude: number;
        address: string;
    }) => void;
    setDestinationLocation: ({
                                 latitude,
                                 longitude,
                                 address,
                             }: {
        latitude: number;
        longitude: number;
        address: string;
    }) => void;
    setOriginDetails: (details: Partial<AddressDetails>) => void;
    setDestinationDetails: (details: Partial<AddressDetails>) => void;
    clearDestination: () => void;
}

declare interface DriverStore {
    drivers: MarkerData[];
    selectedDriver: number | null;
    setSelectedDriver: (driverId: number | null) => void;
    setDrivers: (drivers: MarkerData[]) => void;
    clearSelectedDriver: () => void;
}

declare interface DriverCardProps {
    item: MarkerData;
    selected: number;
    setSelected: () => void;
}

declare type ActiveAddressTab = "desde" | "hasta";