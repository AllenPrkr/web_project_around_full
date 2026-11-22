# Around the U.S. - API con Express y MongoDB

API REST del proyecto Around the U.S. Permite administrar usuarios y tarjetas,
actualizar el perfil, dar o quitar likes y guardar toda la información en
MongoDB.

## Funcionalidad

- Consultar y crear usuarios.
- Obtener y actualizar el perfil del usuario actual.
- Consultar, crear y eliminar tarjetas.
- Dar y quitar likes sin duplicarlos.
- Calcular `isLiked` para cada tarjeta según el usuario actual.
- Validar datos y direcciones URL mediante esquemas de Mongoose.
- Responder de forma centralizada a errores de validación, recursos inexistentes
  y errores internos.

La autorización todavía es temporal: el servidor agrega a cada solicitud un
usuario fijo con el identificador `5d8b8592978f8bd833ca8133`.

## Tecnologías y técnicas

- Node.js y Express 5 para el servidor HTTP.
- TypeScript y ES Modules para el código fuente.
- MongoDB y Mongoose para persistencia, esquemas y validación.
- Expresiones regulares para validar enlaces de avatar e imagen.
- Middleware de Express para JSON, autorización temporal y errores.
- Vitest y Supertest para pruebas automatizadas.
- ESLint y Prettier para calidad y formato del código.

## Estructura

```text
web_project_around_express/
├── src/
│   ├── controllers/
│   │   ├── cards.ts
│   │   └── users.ts
│   ├── middleware/
│   │   └── error-handler.ts
│   ├── models/
│   │   ├── card.ts
│   │   └── user.ts
│   ├── routes/
│   │   ├── cards.ts
│   │   ├── index.ts
│   │   └── users.ts
│   ├── types/express/
│   │   └── index.d.ts
│   └── app.ts
├── tests/
├── .editorconfig
├── .gitignore
├── eslint.config.js
├── package.json
└── tsconfig.json
```

## Requisitos

- Node.js 20.11 o posterior.
- npm.
- MongoDB disponible localmente en `mongodb://127.0.0.1:27017/aroundb`.

## Instalación y ejecución

```bash
npm install
npm run dev
```

El servidor queda disponible en `http://localhost:3000`. El comando de
desarrollo usa `tsx` con recarga automática.

Para compilar y ejecutar la versión de producción:

```bash
npm run build
npm start
```

## Endpoints

### Usuarios

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/users` | Devuelve todos los usuarios |
| `POST` | `/users` | Crea un usuario |
| `GET` | `/users/me` | Devuelve el usuario actual |
| `PATCH` | `/users/me` | Actualiza `name` y `about` |
| `PATCH` | `/users/me/avatar` | Actualiza `avatar` |
| `GET` | `/users/:id` | Devuelve un usuario por `_id` |

Ejemplo para crear un usuario:

```json
{
  "name": "Jacques Cousteau",
  "about": "Explorer",
  "avatar": "https://example.com/avatar.jpg"
}
```

### Tarjetas

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/cards` | Devuelve todas las tarjetas |
| `POST` | `/cards` | Crea una tarjeta |
| `GET` | `/cards/:id` | Devuelve una tarjeta por `_id` |
| `DELETE` | `/cards/:id` | Elimina una tarjeta |
| `PUT` | `/cards/:id/likes` | Agrega el like del usuario actual |
| `DELETE` | `/cards/:id/likes` | Elimina el like del usuario actual |

Ejemplo para crear una tarjeta:

```json
{
  "name": "Valle de Yosemite",
  "link": "https://example.com/yosemite.jpg"
}
```

Las respuestas que contienen tarjetas incluyen `likes` y el booleano calculado
`isLiked`.

## Manejo de errores

Todas las respuestas de error tienen el formato `{ "message": "..." }`:

- `400`: datos inválidos o `_id` con formato incorrecto.
- `404`: usuario, tarjeta o ruta inexistente.
- `500`: error inesperado, con el mensaje
  `Ha ocurrido un error en el servidor`.

## Calidad y pruebas

```bash
npm run lint
npm test
npm run build
```

Las pruebas cubren usuarios, tarjetas, `isLiked`, likes y el middleware
centralizado de errores.

## Autor

Luis A. Toussaint
