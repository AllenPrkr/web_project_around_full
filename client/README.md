# Cliente de Alrededor de los EE. UU.

Aplicacion React y TypeScript para la galeria de lugares. Se conecta a la API
propia del proyecto y usa JWT para restaurar la sesion del usuario.

## Configuracion

Copia `.env.example` como `.env` y define:

```text
VITE_API_URL=http://localhost:3001
```

La variable se incorpora al bundle del navegador; no debe contener secretos.

## Ejecucion

```bash
npm install
npm run dev
```

Para compilar y revisar el cliente:

```bash
npm run build
npm run lint
npm test
```

El archivo `vercel.json` mantiene las rutas de React Router al recargar una
pagina desplegada en Vercel.
