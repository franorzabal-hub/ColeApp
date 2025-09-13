# ColeApp Mobile - App de Comunicación Escolar

App móvil para iOS desarrollada en React Native para la comunicación entre colegios y familias.

## 🚀 Inicio Rápido

### Requisitos Previos

- Node.js 18+
- npm o yarn
- Xcode (para iOS)
- CocoaPods
- Expo CLI (`npm install -g expo-cli`)

### Instalación

1. **Instalar dependencias**
```bash
npm install
# o
yarn install
```

2. **Configurar variables de entorno**
```bash
cp .env.example .env
# Editar .env con tus credenciales de Firebase
```

3. **Instalar pods de iOS (solo Mac)**
```bash
cd ios
pod install
cd ..
```

### Ejecutar la App

#### Modo Desarrollo con Expo

```bash
# Iniciar Expo
npm start

# Ejecutar en iOS
npm run ios

# Ejecutar en Android
npm run android
```

#### Build nativo

```bash
# Build para iOS
npx expo run:ios

# Build para Android
npx expo run:android
```

## 📱 Características

### Pantallas Principales (Tab Bar)

1. **Novedades** - Anuncios y comunicados del colegio
2. **Eventos** - Calendario de actividades escolares
3. **Mensajes** - Chat con profesores y administración
4. **Salidas** - Solicitud de permisos de salida anticipada
5. **Boletines** - Calificaciones e informes académicos

### Funcionalidades

- ✅ Autenticación con Firebase
- ✅ Notificaciones push
- ✅ Navegación con tabs inferior (estilo iOS)
- ✅ Redux para manejo de estado
- ✅ Soporte multiidioma (ES/EN)
- ✅ Modo offline con caché
- ✅ Carga de imágenes y documentos

## 🔧 Configuración de Firebase

1. Crear proyecto en [Firebase Console](https://console.firebase.google.com)

2. Agregar app iOS:
   - Bundle ID: `com.coleapp.mobile`
   - Descargar `GoogleService-Info.plist`
   - Colocar en `ios/ColeApp/`

3. Habilitar servicios:
   - Authentication (Email/Password)
   - Cloud Firestore
   - Cloud Storage
   - Cloud Messaging

4. Actualizar `.env` con las credenciales

## 🏗️ Estructura del Proyecto

```
src/
├── assets/          # Imágenes y recursos
├── components/      # Componentes reutilizables
├── contexts/        # Context providers
├── hooks/           # Custom hooks
├── i18n/            # Traducciones
├── navigation/      # Navegación y rutas
├── screens/         # Pantallas de la app
│   ├── auth/        # Login, registro
│   ├── events/      # Eventos
│   ├── messages/    # Mensajes
│   ├── news/        # Novedades
│   ├── permissions/ # Permisos de salida
│   └── reports/     # Boletines
├── services/        # APIs y servicios
├── store/           # Redux store y slices
├── theme/           # Tema y estilos
└── utils/           # Utilidades
```

## 📝 Scripts Disponibles

```json
{
  "start": "Inicia Expo",
  "ios": "Ejecuta en simulador iOS",
  "android": "Ejecuta en emulador Android",
  "test": "Ejecuta tests",
  "lint": "Verifica código",
  "typecheck": "Verifica tipos TypeScript"
}
```

## 🎨 Personalización

### Colores del Tema

Editar `src/theme/index.ts`:

```typescript
colors: {
  primary: '#2089dc',    // Azul principal
  secondary: '#8F0CE8',   // Morado
  success: '#52c41a',     // Verde
  warning: '#faad14',     // Amarillo
  error: '#ff190c',       // Rojo
}
```

### Iconos del Tab Bar

Los iconos están en `src/navigation/AppNavigator.tsx` usando Material Icons.

## 🐛 Solución de Problemas

### Error de pods en iOS

```bash
cd ios
pod deintegrate
pod install
cd ..
npm run ios
```

### Limpiar caché

```bash
npx expo start -c
```

### Reset Metro bundler

```bash
npx react-native start --reset-cache
```

## 📚 Documentación

- [React Native](https://reactnative.dev)
- [Expo](https://docs.expo.dev)
- [React Navigation](https://reactnavigation.org)
- [Redux Toolkit](https://redux-toolkit.js.org)
- [Firebase](https://firebase.google.com/docs)

## 🤝 Contribuir

1. Fork el proyecto
2. Crear feature branch (`git checkout -b feature/nueva-caracteristica`)
3. Commit cambios (`git commit -m 'Agregar característica'`)
4. Push al branch (`git push origin feature/nueva-caracteristica`)
5. Abrir Pull Request

## 📄 Licencia

MIT License