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
- En Objetivos de Operaciones, las cuentas normales editan objetivos generales y específicos y los guardan en el plan activo. El ejemplo de StrategyCom solo se carga si se solicita; no representa resultados reales. La exportación JSON contiene lo que se ve en el formulario, incluidos cambios aún no guardados.

## Caso Winaz

La cuenta identificada por `WINAZ_DEMO_ACCOUNT_EMAIL` en el backend muestra referencias del documento Winaz en el dashboard y en las herramientas cuando está seleccionado el plan de ejemplo. Misión y visión, Canvas, segmentación, objetivos financieros, objetivos de operaciones y estructura organizacional presentan valores iniciales editables. Al guardarlos quedan en el plan Winaz y su resumen se refleja en el dashboard. Los valores iniciales de esos formularios no se escriben en planes existentes hasta que se guarden. En segmentación y objetivos financieros, los datos previamente guardados en la cuenta se muestran antes que los valores iniciales cuando el plan aún no contiene el formulario.

Al cargar un plan Winaz antiguo se corrigen únicamente las dos notas obsoletas reconocidas de recursos humanos y operaciones; los datos ya editados se conservan. El indicador porcentual del dashboard y el reporte representa áreas con algún dato, no formularios completados. Ante cambios simultáneos se rechaza la versión desactualizada y se solicita recargar el plan.

Las referencias de las demás herramientas son resúmenes de solo lectura incluidos en el frontend, no datos precargados en sus formularios, y no se incluyen automáticamente en exportaciones de planes existentes. Las cifras son proyecciones históricas del documento y deben revisarse por sus inconsistencias. La estructura organizacional usa la dotación del documento con una jerarquía simplificada.

Para comprobar la selección de referencias y el cálculo de áreas con información:

```bash
node --test tests/winazReference.test.mjs
```
