# Alrededor de los EE. UU. - aplicación full stack

Aplicación web full stack para crear una galería personal de lugares. Incluye registro e inicio de sesión, restauración de sesión mediante JWT, edición del perfil y del avatar, creación y eliminación de tarjetas, y la posibilidad de dar o quitar “Me gusta”.

## Estructura

- `client/`: aplicación React con TypeScript y Vite.
- `server/`: API REST creada con Express, TypeScript y MongoDB/Mongoose.
- `package.json`: comandos para instalar y ejecutar ambas partes desde la raíz.

## Tecnologías y técnicas

- React, React Router y Context API.
- TypeScript, Vite, CSS con metodología BEM y diseño adaptable.
- Express, MongoDB, Mongoose y CORS.
- Autenticación temporal con la API de TripleTen y persistencia del token en `localStorage`.
- Rutas protegidas y redirecciones según el estado de autenticación.
- Formularios controlados, validación, estados de carga y mensajes accesibles.
- Pruebas con Vitest, Testing Library y Supertest.

## Ejecución local

Requisitos: Node.js, npm y MongoDB en ejecución.

```bash
npm run install:all
```

En dos terminales separadas:

```bash
npm run dev:server
npm run dev:client
```

El cliente se abre en `http://localhost:3000` y la API escucha en `http://localhost:3001`.

## Verificación

```bash
npm run build --prefix client
npm run lint --prefix client
npm run test --prefix client
npm run build --prefix server
npm run lint --prefix server
npm run test --prefix server
```
