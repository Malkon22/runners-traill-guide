# 🏃 Runners Trail Guide — Full Stack Web App

Aplicación web completa para corredores: **backend Node.js + Express + MongoDB** y **frontend React + Vite**.

## ⚡ Cómo iniciar el proyecto

### 1. Backend
```bash
# Desde la raíz del proyecto
npm install
npm run dev
# → Servidor en http://localhost:3000
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
# → App en http://localhost:5173
```

### 3. MongoDB
Asegúrate de tener MongoDB corriendo en `localhost:27017`.
O edita `MONGODB_URI` en `.env` con tu cadena de conexión de MongoDB Atlas.

### 4. Crear usuario admin
Regístrate normalmente en la web y luego en MongoDB cambia el `role` de tu usuario a `"admin"`:
```js
// En MongoDB Compass o Mongosh:
db.users.updateOne({ email: "tu@email.com" }, { $set: { role: "admin" } })
```

---

Backend RESTful para la aplicación web **Runners Trail Guide**, desarrollado con Node.js, Express y MongoDB.

---

## 🚀 Instalación y ejecución

```bash
# 1. Clonar o descomprimir el proyecto
cd runners-trail-guide

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Edita .env con tus valores

# 4. Ejecutar en modo desarrollo
npm run dev

# 5. Ejecutar en producción
npm start
```

---

## 📁 Estructura del proyecto

```
runners-trail-guide/
├── config/
│   └── db.js                 # Conexión a MongoDB
├── controllers/
│   ├── userController.js     # Lógica de usuarios y estadísticas
│   ├── routeController.js    # Lógica de rutas, ratings y favoritos
│   ├── activityController.js # Lógica de actividades en tiempo real
│   └── commentController.js  # Lógica de comentarios
├── middleware/
│   └── auth.js               # Middleware JWT de autenticación
├── models/
│   ├── user.js               # Esquema de usuario (bcrypt incluido)
│   ├── route.js              # Esquema de ruta/trail
│   ├── activity.js           # Esquema de actividad con coordenadas
│   ├── comment.js            # Esquema de comentario
│   ├── rating.js             # Esquema de calificación (1-5)
│   └── favorite.js           # Esquema de rutas favoritas
├── routes/
│   ├── userRoutes.js         # Endpoints /api/users
│   ├── routeRoutes.js        # Endpoints /api/routes
│   ├── activityRoutes.js     # Endpoints /api/activities
│   └── commentRoutes.js      # Endpoints /api/comments
├── app.js                    # Configuración de Express y middlewares
├── index.js                  # Punto de entrada, arranque del servidor
├── package.json
├── .env.example
└── .gitignore
```

---

## 📡 Endpoints de la API

### 👤 Usuarios — `/api/users`

| Método | Endpoint              | Auth | Descripción               |
|--------|-----------------------|------|---------------------------|
| POST   | `/register`           | No   | Registrar nuevo usuario   |
| POST   | `/login`              | No   | Iniciar sesión (JWT)      |
| GET    | `/profile`            | Sí   | Obtener perfil propio     |
| PUT    | `/profile`            | Sí   | Editar perfil             |
| DELETE | `/profile`            | Sí   | Eliminar cuenta           |
| GET    | `/stats`              | Sí   | Estadísticas del usuario  |

**Registro — Body:**
```json
{
  "nombre": "Ana Gómez",
  "email": "ana@example.com",
  "password": "123456",
  "edad": 28,
  "peso": 60,
  "nivel": "intermedio"
}
```

**Login — Body:**
```json
{ "email": "ana@example.com", "password": "123456" }
```

---

### 🗺️ Rutas (Trails) — `/api/routes`

| Método | Endpoint              | Auth | Descripción                        |
|--------|-----------------------|------|------------------------------------|
| GET    | `/`                   | No   | Listar rutas (con filtros opcionales) |
| GET    | `/favorites`          | Sí   | Rutas favoritas del usuario        |
| GET    | `/:id`                | No   | Obtener ruta por ID                |
| POST   | `/`                   | Sí   | Crear nueva ruta                   |
| PUT    | `/:id`                | Sí   | Actualizar ruta (solo creador)     |
| DELETE | `/:id`                | Sí   | Eliminar ruta (solo creador)       |
| POST   | `/:id/rate`           | Sí   | Calificar ruta (1–5)               |
| POST   | `/:id/favorite`       | Sí   | Guardar/quitar de favoritos        |

**Filtros disponibles (query params):**
```
GET /api/routes?dificultad=facil&distanciaMin=5&distanciaMax=20&tipoTerreno=montaña
```

**Crear ruta — Body:**
```json
{
  "nombre": "Cerro de la Estrella",
  "descripcion": "Ruta urbana con subida al cerro",
  "distancia": 8.5,
  "dificultad": "moderada",
  "tipoTerreno": "mixto",
  "elevacion": 320,
  "tiempoEstimado": 90,
  "coordenadas": [
    { "lat": 19.3417, "lng": -99.0966 },
    { "lat": 19.3450, "lng": -99.0980 }
  ]
}
```

---

### 🏃 Actividades — `/api/activities`

Todos los endpoints requieren autenticación.

| Método | Endpoint          | Descripción                            |
|--------|-------------------|----------------------------------------|
| POST   | `/start`          | Iniciar una actividad                  |
| GET    | `/history`        | Historial de actividades finalizadas   |
| GET    | `/:id`            | Detalle de una actividad               |
| PUT    | `/:id/pause`      | Pausar actividad                       |
| PUT    | `/:id/end`        | Finalizar y guardar actividad          |
| PUT    | `/:id/location`   | Enviar coordenada en tiempo real       |

**Iniciar actividad — Body:**
```json
{ "rutaId": "64f1a2b3c4d5e6f7a8b9c0d1" }
```

**Finalizar actividad — Body:**
```json
{
  "tiempo": 3600,
  "distancia": 10.2,
  "ritmo": 5.88,
  "calorias": 520,
  "coordenadas": [
    { "lat": 19.3417, "lng": -99.0966 },
    { "lat": 19.3500, "lng": -99.1000 }
  ]
}
```

---

### 💬 Comentarios — `/api/comments`

| Método | Endpoint      | Auth | Descripción                     |
|--------|---------------|------|---------------------------------|
| GET    | `/:rutaId`    | No   | Ver comentarios de una ruta     |
| POST   | `/:rutaId`    | Sí   | Publicar comentario             |
| PUT    | `/:id`        | Sí   | Editar comentario (solo autor)  |
| DELETE | `/:id`        | Sí   | Eliminar comentario (solo autor)|

---

## 🔐 Autenticación

Enviar el token JWT en el header de cada petición protegida:

```
Authorization: Bearer <tu_token_aqui>
```

---

## 📊 Estadísticas (`GET /api/users/stats`)

Devuelve:
```json
{
  "totalActividades": 12,
  "totalKm": 98.4,
  "promedioRitmo": 5.72,
  "mejorTiempo": 1800
}
```

---

## 🗄️ Variables de entorno (`.env`)

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/runners_trail_guide
JWT_SECRET=clave_muy_secreta
JWT_EXPIRES_IN=7d
```
