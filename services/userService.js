// services/userService.js
import { File as ExpoFile } from 'expo-file-system';
import { fetch as expoFetch } from 'expo/fetch';
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;
const API_URL = `${API_BASE_URL}/login.php`;

// Función para iniciar sesión
export async function loginUser(correo, password) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        accion: 'login',
        email: correo,
        password: password,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.ok) {
      throw new Error(result.msg || result.error || 'Credenciales incorrectas');
    }

    const rawData = result.data || result;

    // Normalizamos la URL de la foto si viene como ruta relativa desde PHP (ej: "fotos/123.jpg")
    let fotoUrl = rawData.foto || rawData.avatar || '';
    if (fotoUrl && !fotoUrl.startsWith('http') && !fotoUrl.startsWith('file://')) {
      const serverRoot = API_BASE_URL.replace(/\/api\/?$/, '');
      fotoUrl = `${serverRoot}/${fotoUrl}`;
    }

    const userData = {
      id_usuario: rawData.id_usuario || rawData.id,
      id_rol: rawData.id_rol || rawData.rol,
      nombres: rawData.nombres || rawData.nombre || '',
      apellidos: rawData.apellidos || rawData.apellido || '',
      cedula: rawData.cedula || '',
      telefono: rawData.telefono || rawData.phone || '',
      correo: rawData.correo || rawData.email || '',
      foto: fotoUrl,
      estado: rawData.estado || 'ACTIVO',
    };

    return { success: true, data: userData };
  } catch (error) {
    console.error('Error en el login:', error.message);
    return { success: false, error: error.message };
  }
}

// Función para registrar un nuevo pasajero
export async function registerUser({ nombres, apellidos, correo, password, telefono, cedula, foto }) {
  try {
    const formData = new FormData();

    formData.append('accion', 'registro');
    formData.append('nombres', nombres);
    formData.append('apellidos', apellidos);
    formData.append('cedula', cedula || '');
    formData.append('telefono', telefono || '');
    formData.append('email', correo);
    formData.append('password', password);
    formData.append('id_rol', '2');

    // Adjuntar fotografía utilizando ExpoFile
    if (foto && foto.startsWith('file://')) {
      const filename = foto.split('/').pop() || 'photo.jpg';
      const imageFile = new ExpoFile(foto);
      formData.append('fotografia', imageFile, filename);
    } else if (foto && foto.startsWith('http')) {
      formData.append('foto_url', foto);
    }

    const response = await expoFetch(API_URL, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
      },
      body: formData,
    });

    // Capturamos el texto crudo primero para ver qué devuelve PHP
    const responseText = await response.text();
    console.log("RESPUESTA CRUDA DE PHP:", responseText);

    let result;
    try {
      result = JSON.parse(responseText);
    } catch (e) {
      throw new Error(`El servidor no devolvió un JSON válido: ${responseText || 'Respuesta vacía'}`);
    }

    if (!response.ok || !result.ok) {
      throw new Error(result.msg || result.error || 'No se pudo crear la cuenta');
    }

    const rawData = result.data || result;

    // Normalizar URL de fotografía
    let fotoUrl = rawData.foto || '';

    if (
      fotoUrl &&
      !fotoUrl.startsWith('http') &&
      !fotoUrl.startsWith('file://')
    ) {
      const serverRoot = API_BASE_URL.replace(/\/api\/?$/, '');
      fotoUrl = `${serverRoot}/${fotoUrl}`;
    }

    const userData = {
      id_usuario: rawData.id_usuario || rawData.id,
      id_rol: rawData.id_rol || 2,
      nombres: rawData.nombres || nombres,
      apellidos: rawData.apellidos || apellidos,
      cedula: rawData.cedula || cedula || '',
      telefono: rawData.telefono || telefono || '',
      correo: rawData.correo || rawData.email || correo,
      foto: fotoUrl,
      estado: 'ACTIVO',
    };

    return { success: true, data: userData };
  } catch (error) {
    console.error('Error en el registro:', error.message);
    return { success: false, error: error.message };
  }
}

// 1. Solicitar código de recuperación
export async function requestPasswordReset(correo) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        accion: 'solicitar_recuperacion',
        correo: correo,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.ok) {
      throw new Error(result.msg || result.error || 'Error al solicitar la recuperación');
    }

    return { success: true, message: result.msg || 'Código enviado con éxito.' };
  } catch (error) {
    console.error('Error en requestPasswordReset:', error.message);
    return { success: false, error: error.message };
  }
}

// 2. Verificar código OTP y actualizar la contraseña definitivamente en el backend
export async function verifyAndResetPassword(correo, codigo, nuevaPassword) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        accion: 'verificar_recuperacion',
        correo: correo,
        codigo: codigo.trim(),
        nueva_password: nuevaPassword,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.ok) {
      throw new Error(result.msg || result.error || 'El código es inválido o ha expirado.');
    }

    return { success: true, message: result.msg || 'Contraseña actualizada con éxito.' };
  } catch (error) {
    console.error('Error en verifyAndResetPassword:', error.message);
    return { success: false, error: error.message };
  }
}

export async function socialLoginBackend({ provider, email, nombres, apellidos, foto }) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        accion: 'login_social',
        provider,
        email,
        nombres,
        apellidos,
        foto
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.ok) {
      throw new Error(result.msg || 'Error en autenticación social');
    }

    // Si requiere completar datos (usuario nuevo), devolvemos el indicador y los datos
    if (result.requiere_completar_datos) {
      return { 
        success: true, 
        requiere_completar_datos: true, 
        data: result.data 
      };
    }

    // Si ya existía, normalizamos la foto y retornamos el usuario listo para loguearse
    let fotoUrl = result.data.foto || '';
    if (fotoUrl && !fotoUrl.startsWith('http') && !fotoUrl.startsWith('file://')) {
      const serverRoot = API_BASE_URL.replace(/\/api\/?$/, '');
      fotoUrl = `${serverRoot}/${fotoUrl}`;
    }

    return { 
      success: true, 
      requiere_completar_datos: false, 
      data: { ...result.data, foto: fotoUrl } 
    };
  } catch (error) {
    console.error('Error en socialLoginBackend:', error.message);
    return { success: false, error: error.message };
  }
}