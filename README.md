cat << 'EOF' > README.md
# TurisNow

Aplicación móvil desarrollada con React Native y Expo.

## Requisitos previos
- Node.js
- pnpm
- Android Studio / JDK (para compilaciones locales en Android)

## Instalación
```bash
pnpm install
```

## Variables de entorno
1. Crea un archivo `.env` en la raíz del proyecto con las variables requeridas por la app (no subir este archivo a Git).
2. Para compilar versiones release en Android de forma local, configura en `~/.gradle/gradle.properties`:
   - `MYAPP_UPLOAD_STORE_FILE`
   - `MYAPP_UPLOAD_KEY_ALIAS`
   - `MYAPP_UPLOAD_STORE_PASSWORD`
   - `MYAPP_UPLOAD_KEY_PASSWORD`

## Ejecución en desarrollo
```bash
pnpm start
```
EOF
