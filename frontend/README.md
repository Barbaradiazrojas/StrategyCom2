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

## Caso Winaz

La cuenta identificada por `WINAZ_DEMO_ACCOUNT_EMAIL` en el backend muestra referencias del documento Winaz en el dashboard y en las herramientas cuando está seleccionado el plan de ejemplo. Misión y visión y Canvas presentan valores iniciales editables: al guardarlos quedan en el plan Winaz y su resumen se refleja en el dashboard. Los valores iniciales no se escriben en planes existentes hasta que se guarden. Los datos previos de los formularios de la cuenta no se sustituyen.

Las referencias de las demás herramientas son resúmenes de solo lectura incluidos en el frontend, no datos precargados en sus formularios, y no se incluyen automáticamente en exportaciones de planes existentes. Las cifras son proyecciones históricas del documento y deben revisarse por sus inconsistencias.

Para comprobar la selección de referencias y el cálculo de áreas con información:

```bash
node --test tests/winazReference.test.mjs
```
