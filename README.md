# ReciclApp — App Mobile

Aplicación mobile del sistema **ReciclApp** para ciudadanos, desarrollada con **Angular + Ionic + Capacitor**. Permite consultar en tiempo real la ubicación y estado de los contenedores de reciclaje cercanos, y acceder a un sistema de gamificación por reciclaje.

## Funcionalidades

| Tab | Descripción |
|-----|-------------|
| **Mapa** | Mapa interactivo con contenedores geolocalizados y su estado (lleno / medio / vacío) |
| **Tienda / Colección** | Gamificación: gana monedas reciclando y canjéalas por árboles virtuales |
| **Escáner** | Escaneo de QR en contenedores para registrar reciclaje y acumular puntos |

## Requisitos

- Node.js 18+
- Ionic CLI

```bash
npm install -g @ionic/cli
```

## Instalación

```bash
cd recliApp
npm install
```

## Ejecución en navegador

```bash
ionic serve
```

## Compilar para Android

```bash
ionic build
npx cap sync android
npx cap open android
```

Requiere Android Studio instalado.

## Tecnologías

- Angular + Ionic 7
- Capacitor (compilación nativa Android/iOS)
- Leaflet (mapas)
