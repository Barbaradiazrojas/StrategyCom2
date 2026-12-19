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
- La compilación de producción usa `VITE_API_URL` desde `.env.production`, configurado con `https://strategycom2.onrender.com/api`. Si despliegas en otro backend, define `VITE_API_URL` en el entorno de compilación para sustituir esa URL; debe usar HTTPS e incluir `/api`.

## Notas

- La aplicación principal está en `frontend/src`.
- El backend se ejecuta por separado desde `Backend/`.
