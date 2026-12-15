// services/rideService.js

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;
const API_URL = `${API_BASE_URL}/viajes.php`;

// Obtener viajes recientes del usuario usando su id_usuario
export async function fetchUserRides(idUsuario) {
  try {
    const response = await fetch(`${API_URL}?id_usuario=${idUsuario}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const result = await response.json();

    if (!response.ok || !result.ok) {
      throw new Error(result.msg || result.error || 'Error al obtener los viajes');
    }

    const data = result.data || [];

    // Mapeamos los datos al formato que espera la app móvil
    return data.map((viaje) => ({
      id_viaje: viaje.id_viaje.toString(),
      origen: viaje.origen,
      destino: viaje.destino,
      lat_origen: viaje.lat_origen ? parseFloat(viaje.lat_origen) : 0,
      lng_origen: viaje.lng_origen ? parseFloat(viaje.lng_origen) : 0,
      lat_destino: viaje.lat_destino ? parseFloat(viaje.lat_destino) : 0,
      lng_destino: viaje.lng_destino ? parseFloat(viaje.lng_destino) : 0,
      tiempo_estimado: viaje.tiempo_estimado ? parseInt(viaje.tiempo_estimado) : 0,
      tarifa_estimada: viaje.tarifa_estimada,
      tarifa_final: viaje.tarifa_final,
      tipo_pago: viaje.tipo_pago || 'EFECTIVO',
      estado: viaje.estado,
      id_conductor: viaje.conductores?.id_conductor || 0,
      correo: viaje.conductores?.usuarios?.correo || '',
      fecha_solicitud: viaje.fecha_solicitud,
      conductor: viaje.conductores ? {
        id_conductor: viaje.conductores.id_conductor,
        nombres: viaje.conductores.usuarios?.nombres || 'Conductor',
        apellidos: viaje.conductores.usuarios?.apellidos || '',
        foto: viaje.conductores.usuarios?.foto || '',
        asientos: 4,
        rating: viaje.conductores.rating || 5.0
      } : null
    }));
  } catch (error) {
    console.error("Error al obtener viajes desde la API PHP:", error);
    return [];
  }
}

// Crear una nueva solicitud de viaje
export async function createRideRequest(rideData) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        accion: 'crear',
        id_usuario: rideData.userId,
        origen: rideData.originAddress,
        destino: rideData.destinationAddress,
        lat_origen: rideData.originLat,
        lng_origen: rideData.originLng,
        lat_destino: rideData.destinationLat,
        lng_destino: rideData.destinationLongitude,
        tarifa_estimada: rideData.farePrice,
        distancia_km: rideData.distanceKm,
        tiempo_estimado: rideData.estimatedTime
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.ok) {
      throw new Error(result.msg || result.error || 'No se pudo crear el viaje');
    }

    return result.data;
  } catch (error) {
    console.error("Error al crear viaje en la API PHP:", error);
    throw error;
  }
}

// Actualizar el estado del viaje
export async function updateRideStatus(idViaje, estado, idConductor = null) {
  try {
    const bodyPayload = {
      accion: 'actualizar_estado',
      id_viaje: Number(idViaje),
      estado: estado,
    };

    if (idConductor) {
      bodyPayload.id_conductor = Number(idConductor);
    }

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bodyPayload),
    });

    const result = await response.json();

    if (!response.ok || !result.ok) {
      throw new Error(result.msg || result.error || 'Error al actualizar el estado del viaje');
    }

    return { success: true, data: result.data };
  } catch (error) {
    console.error("Error al actualizar estado del viaje:", error);
    return { success: false, error: error.message };
  }
}

// Obtener detalles de un viaje específico
export async function getRideDetails(idViaje) {
  try {
    const response = await fetch(`${API_URL}?id_viaje=${idViaje}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const result = await response.json();

    if (!response.ok || !result.ok) {
      throw new Error(result.msg || result.error || 'No se pudo obtener el detalle del viaje');
    }

    return { success: true, data: result.data };
  } catch (error) {
    console.error("Error al obtener detalles del viaje:", error);
    return { success: false, error: error.message };
  }
}

// Registrar calificación
export async function rateDriver({ id_viaje, id_pasajero, id_conductor, calificacion, comentario }) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        accion: 'calificar',
        id_viaje: Number(id_viaje),
        id_pasajero: Number(id_pasajero),
        id_conductor: Number(id_conductor),
        calificacion: Number(calificacion),
        comentario: comentario || ''
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.ok) {
      throw new Error(result.msg || result.error || 'Error al registrar la calificación');
    }

    return { success: true, data: result.data };
  } catch (error) {
    console.error("Error al calificar al conductor en la API PHP:", error);
    return { success: false, error: error.message };
  }
}