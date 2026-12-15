const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Vital para que pnpm y los módulos nativos como react-native-maps no rompan rutas
config.resolver.unstable_enableSymlinks = true;

module.exports = config;