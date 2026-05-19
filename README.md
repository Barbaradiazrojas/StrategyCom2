# StrategyCom

Este repositorio contiene la aplicación StrategyCom con backend y frontend separados.

## Estructura principal

- `Backend/` - servidor Express que expone la API.
- `frontend/` - aplicación React + Vite.

> Nota: la aplicación principal está en `frontend/`.

## Arranque del backend

```bash
cd Backend
npm install
npm run dev
```

El backend debe quedar disponible en:

- `http://127.0.0.1:5000/health`

## Arranque del frontend

```bash
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 4173
```

El frontend debe quedar disponible en:

- `http://127.0.0.1:4173/index.html`

## Recomendaciones

- Usa Node.js `20.19.0` o superior (ideal `22.12.0+`) para el frontend Vite.
- Si el backend ya está corriendo en el puerto `5000`, deténlo antes de arrancar otra instancia.
- Si necesitas ejecutar el frontend en otro puerto, ajusta el flag `--port`.
