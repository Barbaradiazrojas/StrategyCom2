# Frontend StrategyCom

Esta carpeta contiene el frontend real de StrategyCom.

## Arranque local

```bash
cd frontend
npm install
cp .env.example .env.development.local
npm run dev -- --host 127.0.0.1 --port 4173
```

Abre en el navegador:

- `http://127.0.0.1:4173/index.html`

## Requisitos

- Node.js `20.19.0` o superior (mejor `22.12.0+`).
- Si Vite muestra advertencias de versión de Node, actualiza Node antes de continuar.
- Para producción, define `VITE_API_URL` en el entorno de compilación con la URL HTTPS real del backend y el sufijo `/api`. La compilación falla si falta o apunta a localhost/una URL de ejemplo.

## Notas

- La aplicación principal está en `frontend/src`.
- El backend se ejecuta por separado desde `Backend/`.
