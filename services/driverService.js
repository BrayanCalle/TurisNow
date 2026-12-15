// services/driverService.js

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;
const API_URL = `${API_BASE_URL}/conductores.php`;

export async function fetchDrivers() {
  try {
    const response = await fetch(API_URL, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const result = await response.json();

    if (!response.ok || !result.ok) {
      throw new Error(result.msg || result.error || 'Error al obtener los conductores');
    }

    const data = result.data || [];
    console.log("data aqui:", data);

    // Mapeamos los datos de la respuesta JSON de PHP al formato que espera la app móvil
    return data.map((item) => {
      // El endpoint de PHP devuelve el objeto de vehículos directamente
      const vehiculoReal = item.vehiculos;

      return {
        id_conductor: item.id_conductor,
        licencia: item.licencia || null,
        nombres: item.usuarios?.nombres || '',
        apellidos: item.usuarios?.apellidos || '',
        foto: item.usuarios?.foto || '',
        rating: item.rating ? item.rating.toString() : '5.00',
        latitud: item.latitud ? parseFloat(item.latitud) : 0,
        longitud: item.longitud ? parseFloat(item.longitud) : 0,
        disponible: item.disponible,
        vehiculo: vehiculoReal ? {
          id_vehiculo: vehiculoReal.id_vehiculo,
          placa: vehiculoReal.placa,
          marca: vehiculoReal.marca,
          modelo: vehiculoReal.modelo,
          color: vehiculoReal.color,
          anio: vehiculoReal.anio,
          estado: vehiculoReal.estado,
        } : null,
      };
    });
  } catch (error) {
    console.error("Error al obtener conductores desde la API TurisNow:", error);
    throw error;
  }
}