# API de Alrededor de los EE. UU.

API REST con Express, TypeScript, MongoDB y Mongoose. La API implementa
registro e inicio de sesion propios, JWT, bcryptjs, autorizacion por usuario,
validacion de datos y limitadores de peticiones para las rutas de autenticacion.

## Configuracion

Copia `.env.example` como `.env` y define:

- `PORT`: puerto HTTP.
- `DATABASE_URL`: cadena de conexion de MongoDB.
- `CLIENT_ORIGIN`: origen permitido por CORS.
- `JWT_SECRET`: secreto privado para firmar los tokens.

## Ejecucion

```bash
npm install
npm run dev
```

Para produccion:

```bash
npm run build
npm start
```

## Rutas

| Metodo | Ruta | Acceso | Descripcion |
| --- | --- | --- | --- |
| `GET` | `/health` | Publico | Estado del servicio |
| `POST` | `/signup` | Publico | Registra una cuenta |
| `POST` | `/signin` | Publico | Inicia sesion y devuelve JWT |
| `GET` | `/users` | JWT | Lista perfiles sin email ni password |
| `GET` | `/users/me` | JWT | Devuelve el perfil autenticado |
| `PATCH` | `/users/me` | JWT | Actualiza nombre y descripcion |
| `PATCH` | `/users/me/avatar` | JWT | Actualiza el avatar |
| `GET` | `/users/:id` | JWT | Devuelve un perfil publico |
| `GET` | `/cards` | JWT | Lista las tarjetas del usuario |
| `POST` | `/cards` | JWT | Crea una tarjeta |
| `GET` | `/cards/:id` | JWT | Consulta una tarjeta |
| `DELETE` | `/cards/:id` | JWT | Elimina una tarjeta propia |
| `PUT` | `/cards/:id/likes` | JWT | Agrega un like propio |
| `DELETE` | `/cards/:id/likes` | JWT | Quita un like propio |

Las respuestas de usuario nunca incluyen el hash de la password. El email solo
se incluye en la cuenta del usuario autenticado.

## Verificacion

```bash
npm run lint
npm test
npm run build
```
