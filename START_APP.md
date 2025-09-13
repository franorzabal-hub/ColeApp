# 🚀 CÓMO EJECUTAR LA APP - GUÍA RÁPIDA

## ✅ Todo está configurado y listo!

La app ya está ejecutándose en el servidor de desarrollo Expo en: **http://localhost:8081**

## 📱 Para ver la app en tu dispositivo:

### Opción 1: En el Simulador de iOS (Recomendado)

1. **Abre una nueva terminal** y navega a la carpeta:
```bash
cd /Users/franciscoorzabal/Documents/Projects/Cole-App-2/mobile-app
```

2. **Ejecuta el simulador**:
```bash
npx expo run:ios
```

O si prefieres usar Expo Go:
```bash
i
```
(presiona la tecla 'i' en la terminal donde está corriendo Expo)

### Opción 2: En tu iPhone físico

1. **Instala la app Expo Go** desde el App Store

2. **Escanea el código QR** que aparece en la terminal o en http://localhost:8081

3. La app se abrirá automáticamente en Expo Go

## 🔑 Credenciales de Prueba

Para iniciar sesión usa:
- **Email**: test@test.com
- **Contraseña**: password123

## 📊 Estado Actual

✅ **Servidor Expo**: Ejecutándose en http://localhost:8081
✅ **Metro Bundler**: Activo y listo
✅ **Dependencias**: Todas instaladas
✅ **Assets**: Creados y configurados
✅ **Firebase**: Configurado en modo mock para desarrollo

## 🎯 Pantallas Disponibles

La app tiene 5 secciones en el tab bar inferior:

1. **Novedades** - Feed de anuncios del colegio ✅
2. **Eventos** - Calendario de actividades
3. **Mensajes** - Chat con profesores
4. **Salidas** - Permisos digitales
5. **Boletines** - Calificaciones e informes

## ⚠️ Solución de Problemas

Si encuentras algún error:

1. **Limpia el caché**:
```bash
npx expo start -c
```

2. **Reinstala dependencias**:
```bash
rm -rf node_modules
npm install --legacy-peer-deps
```

3. **Reinicia el servidor**:
```bash
# Detén el servidor actual (Ctrl+C)
npx expo start --clear
```

## 🛠️ Comandos Útiles

```bash
# Ver logs en tiempo real
npx expo start

# Abrir en iOS
i

# Abrir en Android
a

# Recargar la app
r

# Abrir herramientas de desarrollo
m
```

## 📝 Notas

- La app está configurada con datos mock para que puedas probarla sin necesidad de backend
- Todas las imágenes y logos son placeholders temporales
- Las notificaciones están simuladas para desarrollo

---

**La app ya está lista para usar!** Solo abre el simulador de iOS con `npx expo run:ios` o presiona 'i' en la terminal.