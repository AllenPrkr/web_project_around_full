# Alrededor de los EE. UU.

Aplicacion full stack para crear una galeria personal de lugares de Estados
Unidos. Incluye registro, inicio de sesion con JWT, restauracion de sesion,
edicion del perfil y avatar, tarjetas privadas por usuario y likes.

## Estructura

- `client/`: aplicacion React con TypeScript, Vite y React Router.
- `server/`: API REST con Express, TypeScript, MongoDB y Mongoose.

## Tecnologias y tecnicas

- React, Context API y rutas protegidas.
- Express, Mongoose y validacion de esquemas.
- JWT, bcryptjs, CORS y limitacion de peticiones.
- Variables de entorno para la configuracion local y de produccion.
- Pruebas con Vitest, Testing Library y Supertest.

## Ejecucion local

Requisitos: Node.js, npm y MongoDB en ejecucion.

1. Copia `server/.env.example` como `server/.env` y define una clave
   `JWT_SECRET` segura.
2. Copia `client/.env.example` como `client/.env`.
3. Instala las dependencias:

```bash
npm run install:all
```

En dos terminales separadas:

```bash
npm run dev:server
npm run dev:client
```

El cliente se abre en `http://localhost:3000` y la API en
`http://localhost:3001`.

## API

- `POST /signup` y `POST /signin` son las rutas publicas de autenticacion.
- `GET /health` devuelve el estado del servicio sin requerir autenticacion.
- El resto de rutas requiere `Authorization: Bearer <token>`.
- Cada usuario solo consulta sus tarjetas y solo puede modificar sus propios
  perfiles y tarjetas.

## Despliegues

Configura dos proyectos de Vercel desde este repositorio:

- Front end: Root Directory `client`.
- API: Root Directory `server`.

URLs publicas:

- Front end: [https://web-project-around-full-client-lilac.vercel.app](https://web-project-around-full-client-lilac.vercel.app)
- API: [https://web-project-around-full-api-six.vercel.app](https://web-project-around-full-api-six.vercel.app)

## Verificacion

```bash
npm run build --prefix client
npm run lint --prefix client
npm run test --prefix client
npm run build --prefix server
npm run lint --prefix server
npm run test --prefix server
```
