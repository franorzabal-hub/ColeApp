# 📱 INSTRUCCIONES PARA ABRIR EN TU IPHONE CON EXPO GO

## ⚠️ Problema Temporal
Hay un límite de archivos abiertos en el sistema que está impidiendo que Expo funcione correctamente. Aquí está la solución:

## 🔧 SOLUCIÓN RÁPIDA

### Paso 1: Cierra todas las terminales y reinicia Expo

1. **Cierra TODAS las terminales abiertas**

2. **Abre UNA NUEVA terminal** y ejecuta estos comandos:
```bash
cd /Users/franciscoorzabal/Documents/Projects/Cole-App-2/mobile-app

# Limpia el caché y reinicia
rm -rf node_modules/.cache
npx expo start -c
```

### Paso 2: Conecta tu iPhone

Cuando Expo esté ejecutándose, verás algo como:
```
› Metro waiting on exp://192.168.1.XXX:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)
```

### Opción A: URL Manual (MÁS FÁCIL)
1. Abre **Expo Go** en tu iPhone
2. Toca **"Enter URL manually"**
3. Escribe exactamente: `exp://192.168.1.XXX:8081`
   (Reemplaza XXX con los números que aparecen en tu terminal)

### Opción B: Desde la misma red WiFi
1. Asegúrate de que tu iPhone y Mac estén en la **misma red WiFi**
2. En Expo Go, debería aparecer automáticamente en **"Recently in development"**
3. Tócalo para abrir

## 📝 ALTERNATIVA: Crear un QR Manual

Si necesitas un código QR, puedes:
1. Ir a https://www.qr-code-generator.com/
2. Pegar la URL: `exp://192.168.1.XXX:8081`
3. Generar el QR
4. Escanearlo con Expo Go

## 🔑 Credenciales de Prueba
- **Email:** test@test.com
- **Contraseña:** password123

## 💡 TIPS
- Si dice "Network response timed out", verifica:
  - Que estés en la misma red WiFi
  - Que no haya firewall bloqueando
  - Prueba reiniciar el WiFi en tu iPhone

## 🚀 Comando Completo Recomendado
```bash
# En una terminal NUEVA y LIMPIA:
cd /Users/franciscoorzabal/Documents/Projects/Cole-App-2/mobile-app
npx kill-port 8081
npx expo start --localhost
```

Luego en tu iPhone:
- Abre Expo Go
- Toca "Enter URL manually"
- Escribe: `exp://localhost:8081`

---

**NOTA:** El problema de "too many open files" es común en macOS. Si persiste, reinicia tu Mac o ejecuta:
```bash
sudo launchctl limit maxfiles 65536 200000
```