import { Driver, MarkerData } from "@/types/type";

const directionsAPI = process.env.EXPO_PUBLIC_GOOGLE_API_KEY || "";
const ROUTES_API_URL = "https://routes.googleapis.com/directions/v2:computeRoutes";

export const generateMarkersFromData = ({
    data,
    userLatitude,
    userLongitude,
}: {
    data: Driver[];
    userLatitude: number;
    userLongitude: number;
}): MarkerData[] => {
    return data.map((driver) => {
        const latOffset = (Math.random() - 0.5) * 0.01;
        const lngOffset = (Math.random() - 0.5) * 0.01;

        return {
            ...driver,
            latitud: userLatitude + latOffset,
            longitud: userLongitude + lngOffset,
            title: `${driver.nombres} ${driver.apellidos}`,
            profile_image_url: driver.foto,
        };
    });
};

export const calculateRegion = ({
    userLatitude,
    userLongitude,
    destinationLatitude,
    destinationLongitude,
}: {
    userLatitude: number | null;
    userLongitude: number | null;
    destinationLatitude?: number | null;
    destinationLongitude?: number | null;
}) => {
    if (!userLatitude || !userLongitude) {
        return {
            latitude: -4.3783382,
            longitude: -79.9445971,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
        };
    }

    if (!destinationLatitude || !destinationLongitude) {
        return {
            latitude: userLatitude,
            longitude: userLongitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
        };
    }

    const minLat = Math.min(userLatitude, destinationLatitude);
    const maxLat = Math.max(userLatitude, destinationLatitude);
    const minLng = Math.min(userLongitude, destinationLongitude);
    const maxLng = Math.max(userLongitude, destinationLongitude);

    const latitudeDelta = (maxLat - minLat) * 1.3;
    const longitudeDelta = (maxLng - minLng) * 1.3;

    const latitude = (userLatitude + destinationLatitude) / 2;
    const longitude = (userLongitude + destinationLongitude) / 2;

    return {
        latitude,
        longitude,
        latitudeDelta,
        longitudeDelta,
    };
};

const getRouteDurationSeconds = async (
    origin: { latitude: number; longitude: number },
    destination: { latitude: number; longitude: number }
): Promise<number> => {
    const response = await fetch(ROUTES_API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": directionsAPI,
            "X-Goog-FieldMask": "routes.duration",
        },
        body: JSON.stringify({
            origin: {
                location: {
                    latLng: { latitude: origin.latitude, longitude: origin.longitude },
                },
            },
            destination: {
                location: {
                    latLng: { latitude: destination.latitude, longitude: destination.longitude },
                },
            },
            travelMode: "DRIVE",
        }),
    });

    const data = await response.json();
    const durationStr = data?.routes?.duration; // Ej: "240s"
    return durationStr ? parseInt(durationStr.replace("s", ""), 10) : 120;
};

export const calculateDriverTimes = async ({
    markers,
    userLatitude,
    userLongitude,
    destinationLatitude,
    destinationLongitude,
}: {
    markers: MarkerData[];
    userLatitude: number | null;
    userLongitude: number | null;
    destinationLatitude: number | null;
    destinationLongitude: number | null;
}) => {
    if (
        !userLatitude ||
        !userLongitude ||
        !destinationLatitude ||
        !destinationLongitude
    )
        return;

    try {
        // Calculamos la ruta del usuario al destino una sola vez para ahorrar cuota
        const timeToDestination = await getRouteDurationSeconds(
            { latitude: userLatitude, longitude: userLongitude },
            { latitude: destinationLatitude, longitude: destinationLongitude }
        );

        const timesPromises = markers.map(async (marker) => {
            const timeToUser = await getRouteDurationSeconds(
                { latitude: marker.latitud, longitude: marker.longitud },
                { latitude: userLatitude, longitude: userLongitude }
            );

            const totalTime = (timeToUser + timeToDestination) / 60; // Minutos
            const price = Math.max(1.5, totalTime * 0.5).toFixed(2); // Tarifa mínima $1.50

            return { ...marker, time: totalTime, price };
        });

        return await Promise.all(timesPromises);
    } catch (error) {
        console.error("Error calculating driver times:", error);
    }
};

export interface ReverseGeocodedAddress {
    formattedAddress: string;
    callePrincipal: string;
    calleSecundaria: string;
    barrio: string;
    referencia?: string;
}

const PLUS_CODE_REGEX = /^[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,4}$/i;

const isPlusCode = (value: string) => PLUS_CODE_REGEX.test(value.trim());

const cleanText = (name?: string | null): string => {
    if (!name) return "";
    const stripped = String(name)
        .replace(/^[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,4}[,\s]*/i, "")
        .replace(/,\s*(Ecuador|Loja|Imbabura|Macar[áa]|Otavalo)\s*$/i, "")
        .trim();

    if (!stripped || isPlusCode(stripped)) return "";
    return stripped;
};

const extractSecondaryFromText = (text: string, primaryStreet: string): string => {
    const match = text.match(/([^,]+?)\s+(?:y|&)\s+([^,]+?)(?:,|$)/i);
    if (!match) return "";
    const partA = cleanText(match[1]);
    const partB = cleanText(match[2]);
    if (partA && partA.toLowerCase() !== primaryStreet.toLowerCase()) return partA;
    if (partB && partB.toLowerCase() !== primaryStreet.toLowerCase()) return partB;
    return "";
};

const SECTOR_TYPES_PRIORITY = [
    "neighborhood",
    "sublocality_level_1",
    "sublocality",
    "administrative_area_level_3",
];

const normalizeText = (value: string): string =>
    value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

const CITY_OR_CANTON_BLACKLIST = new Set([
    "macara",
    "Macara",
    "loja",
    "otavalo",
    "ibarra",
    "cotacachi",
    "antonio ante",
    "atuntaqui",
    "ecuador",
]);

const STREET_PREFIX_REGEX = /^(calle|av\.?|avenida|psje\.?|pasaje|via|vía|tramo|n\d+|s\d+)\b/i;

const isLikelyStreetName = (candidate: string, knownStreets: string[]): boolean => {
    const normCandidate = normalizeText(candidate);
    if (!normCandidate) return false;
    if (STREET_PREFIX_REGEX.test(candidate.trim())) return true;
    return knownStreets.some((street) => normalizeText(street) === normCandidate);
};

const extractCityNames = (results: any[]): Set<string> => {
    const names = new Set<string>(CITY_OR_CANTON_BLACKLIST);
    for (const item of results) {
        const comps: any[] = item?.address_components || [];
        for (const c of comps) {
            if (
                Array.isArray(c.types) &&
                (c.types.includes("locality") || c.types.includes("administrative_area_level_2"))
            ) {
                const raw = c.long_name || c.short_name;
                if (raw) {
                    const cleaned = cleanText(raw);
                    if (cleaned) names.add(normalizeText(cleaned));
                }
            }
        }
    }
    return names;
};

const extractBarrioFromResults = (results: any[], forbiddenNames: Set<string>): string => {
    for (const targetType of SECTOR_TYPES_PRIORITY) {
        for (const item of results) {
            const comp = item?.address_components?.find(
                (c: any) => Array.isArray(c.types) && c.types.includes(targetType)
            );
            if (comp?.long_name) {
                const candidate = cleanText(comp.long_name);
                if (candidate && !forbiddenNames.has(normalizeText(candidate))) {
                    return candidate;
                }
            }

            if (
                Array.isArray(item?.types) &&
                item.types.includes(targetType) &&
                item?.formatted_address
            ) {
                const firstPart = cleanText(String(item.formatted_address).split(",")[0] || "");
                if (firstPart && !forbiddenNames.has(normalizeText(firstPart))) {
                    return firstPart;
                }
            }
        }
    }
    return "";
};

const extractReferenciaFromResults = (results: any[], knownStreets: string[]): string => {
    for (const item of results) {
        const types: string[] = Array.isArray(item?.types) ? item.types : [];
        const isLandmark =
            types.includes("premise") ||
            types.includes("point_of_interest") ||
            types.includes("establishment");

        if (!isLandmark) continue;

        const premiseComp = item?.address_components?.find(
            (c: any) => Array.isArray(c.types) && c.types.includes("premise")
        );
        if (premiseComp?.long_name) {
            const cleaned = cleanText(premiseComp.long_name);
            if (cleaned && !isLikelyStreetName(cleaned, knownStreets)) {
                return cleaned;
            }
        }

        if (item?.formatted_address) {
            const beforeComma = cleanText(String(item.formatted_address).split(",")[0] || "");
            if (
                beforeComma &&
                !beforeComma.includes(" y ") &&
                !isLikelyStreetName(beforeComma, knownStreets)
            ) {
                return beforeComma;
            }
        }
    }
    return "";
};

let geocodeRequestCount = 0;

const fetchGeocodeRaw = async (lat: number, lng: number, label = "main") => {
    geocodeRequestCount += 1;
    console.log(`[GEOCODE #${geocodeRequestCount}] (${label}) -> lat: ${lat}, lng: ${lng}`);

    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&language=es&region=EC&key=${directionsAPI}`;
    const response = await fetch(url);
    return response.json();
};

export const reverseGeocodeAddress = async (
    latitude: number,
    longitude: number
): Promise<ReverseGeocodedAddress> => {
    const emptyResult: ReverseGeocodedAddress = {
        formattedAddress: "",
        callePrincipal: "",
        calleSecundaria: "",
        barrio: "",
        referencia: "",
    };

    if (!directionsAPI) return emptyResult;

    try {
        const data = await fetchGeocodeRaw(latitude, longitude, "principal");
        const results: any[] = data?.results || [];
        if (!results.length) {
            console.log("[GEOCODE] Sin resultados para estas coordenadas");
            return emptyResult;
        }

        const cityLower = extractCityNames(results);

        // 1. Recolectar todas las rutas limpias del primer resultado y de los demás resultados
        const collectedRoutes: string[] = [];
        const pushRoute = (raw?: string) => {
            const cleaned = cleanText(raw);
            if (
                cleaned &&
                !collectedRoutes.some((r) => r.toLowerCase() === cleaned.toLowerCase())
            ) {
                collectedRoutes.push(cleaned);
            }
        };

        for (const item of results) {
            const comps: any[] = item?.address_components || [];
            for (const c of comps) {
                if (Array.isArray(c.types) && c.types.includes("route")) {
                    pushRoute(c.long_name || c.short_name);
                }
            }
        }

        let callePrincipal = collectedRoutes[0] || "";
        let calleSecundaria = collectedRoutes[1] || "";

        // 2. Si no hubo calle principal en address_components, revisar intersecciones
        if (!callePrincipal) {
            const intersectionResult = results.find(
                (r) => Array.isArray(r.types) && r.types.includes("intersection")
            );
            if (intersectionResult) {
                const match = String(intersectionResult.formatted_address || "").match(
                    /([^,]+?)\s+(?:y|&)\s+([^,]+?)(?:,|$)/i
                );
                if (match) {
                    callePrincipal = cleanText(match[1]);
                    if (!calleSecundaria) {
                        const sec = cleanText(match[2]);
                        if (sec && sec.toLowerCase() !== callePrincipal.toLowerCase()) {
                            calleSecundaria = sec;
                        }
                    }
                }
            }
        }

        // 3. Si aún falta calle secundaria, buscar "calle A y calle B" en formatted_address de results
        if (!calleSecundaria && callePrincipal) {
            for (const item of results) {
                const candidate = extractSecondaryFromText(
                    String(item?.formatted_address || ""),
                    callePrincipal
                );
                if (candidate) {
                    calleSecundaria = candidate;
                    break;
                }
            }
        }

        // 4. Respaldo desplazado ~20m solo si sigue faltando calle secundaria y hay principal
        if (!calleSecundaria && callePrincipal) {
            const offsetData = await fetchGeocodeRaw(
                latitude + 0.00018,
                longitude + 0.00018,
                "secundaria-offset"
            );
            const offsetResults: any[] = offsetData?.results || [];
            for (const item of offsetResults) {
                const offsetRoute = item?.address_components?.find(
                    (c: any) => Array.isArray(c.types) && c.types.includes("route")
                );
                const candidate = cleanText(offsetRoute?.long_name || offsetRoute?.short_name);
                if (candidate && candidate.toLowerCase() !== callePrincipal.toLowerCase()) {
                    calleSecundaria = candidate;
                    break;
                }
            }
        }

        const forbiddenNames = extractCityNames(results);
        const knownStreets = [callePrincipal, calleSecundaria].filter(Boolean);
        const barrio = extractBarrioFromResults(results, forbiddenNames);
        const referencia = extractReferenciaFromResults(results, knownStreets);

        const formattedAddress = callePrincipal || "";

        return {
            formattedAddress,
            callePrincipal,
            calleSecundaria,
            barrio,
            referencia,
        };
    } catch (error) {
        console.log("ERROR REVERSE GEOCODE:", error);
        return emptyResult;
    }
};