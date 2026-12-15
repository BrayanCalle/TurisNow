import { useState, useEffect, useCallback } from "react";

const SERVER_URL = process.env.EXPO_PUBLIC_SERVER_URL;

export const fetchAPI = async (url: string, options?: RequestInit) => {
    const cleanUrl = url.replace(/\/\(api\)\//, '/api/');

    const fullUrl = cleanUrl.startsWith("http") 
        ? cleanUrl 
        : `${SERVER_URL}${cleanUrl.startsWith("/") ? "" : "/"}${cleanUrl}`;

    const defaultHeaders: HeadersInit = {
        "Content-Type": "application/json",
        "Accept": "application/json",
        ...options?.headers,
    };

    try {
        const response = await fetch(fullUrl, {
            ...options,
            headers: defaultHeaders,
        });

        const responseText = await response.text();

        if (!response.ok) {
            console.error(`Backend Error Response (${response.status}):`, responseText);
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        // Si la respuesta empieza con '<', significa que nos devolvió HTML (error de servidor)
        if (responseText.trim().startsWith("<")) {
            console.error("El servidor devolvió HTML en vez de JSON:", responseText);
            throw new Error("Respuesta inválida del servidor (HTML recibido).");
        }

        return JSON.parse(responseText);
    } catch (error) {
        console.error("Fetch error:", error);
        throw error;
    }
};

export const useFetch = <T>(url: string, options?: RequestInit) => {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const result = await fetchAPI(url, options);
            setData(result.data ?? result);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setLoading(false);
        }
    }, [url, options]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return { data, loading, error, refetch: fetchData };
};