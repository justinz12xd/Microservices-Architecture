# Task Microservices

Sistema de Gestión de Tareas con arquitectura de microservicios usando Node.js, Express, JWT, MongoDB y Docker.

## Frontend de Prueba

El proyecto incluye un frontend simple para probar los microservicios ubicado en `frontend/`.

### Ejecutar el Frontend

1. Primero inicia los microservicios:
```bash
docker compose up --build
```

2. Abre el archivo `frontend/index.html` en tu navegador, o usa un servidor local:
```bash
# Con Python
cd frontend && python -m http.server 3000

# Con Node.js (npx)
npx serve frontend -l 3000
```

3. Accede a `http://localhost:3000`

### Funcionalidades del Frontend
- Registro e inicio de sesión de usuarios
- CRUD completo de tareas con filtros por estado
- CRUD completo de proyectos
- Gestión de notificaciones simuladas
- Interfaz moderna y responsive

## Arquitectura

El sistema está compuesto por 5 microservicios independientes:

| Servicio | Puerto | Descripción |
|----------|--------|-------------|
| api-gateway | 8000 | Gateway principal, valida JWT y redirige peticiones |
| auth-service | 3001 | Autenticación, registro, login y gestión de usuarios |
| tasks-service | 3002 | CRUD de tareas |
| projects-service | 3003 | CRUD de proyectos |
| notifications-service | 3004 | Notificaciones (simuladas) |

Cada servicio tiene su propia base de datos MongoDB.

## Requisitos

- Docker
- Docker Compose

## Instalación y Ejecución

1. Clonar o descargar el proyecto

2. Navegar a la carpeta del proyecto:
```bash
cd task-microservices
```

3. Construir y ejecutar todos los servicios:
```bash
docker compose up --build
```

4. El API Gateway estará disponible en: `http://localhost:8000`

Para ejecutar en segundo plano:
```bash
docker compose up --build -d
```

Para detener los servicios:
```bash
docker compose down
```

Para detener y eliminar volúmenes (bases de datos):
```bash
docker compose down -v
```

## Endpoints API

Todas las peticiones se realizan a través del API Gateway en `http://localhost:8000`

### Autenticación

#### Registrar usuario
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Obtener perfil (requiere token)
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

### Tareas (requieren autenticación)

#### Obtener todas las tareas
```http
GET /api/tasks
Authorization: Bearer <token>
```

#### Obtener tareas por estado
```http
GET /api/tasks?status=pending
Authorization: Bearer <token>
```

#### Crear tarea
```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Mi primera tarea",
  "description": "Descripción de la tarea",
  "status": "pending",
  "projectId": "opcional_project_id"
}
```

#### Obtener tarea por ID
```http
GET /api/tasks/:id
Authorization: Bearer <token>
```

#### Actualizar tarea
```http
PUT /api/tasks/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Tarea actualizada",
  "status": "in_progress"
}
```

#### Eliminar tarea
```http
DELETE /api/tasks/:id
Authorization: Bearer <token>
```

### Proyectos (requieren autenticación)

#### Obtener todos los proyectos
```http
GET /api/projects
Authorization: Bearer <token>
```

#### Crear proyecto
```http
POST /api/projects
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Mi Proyecto",
  "description": "Descripción del proyecto"
}
```

#### Obtener proyecto por ID
```http
GET /api/projects/:id
Authorization: Bearer <token>
```

#### Actualizar proyecto
```http
PUT /api/projects/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Proyecto actualizado",
  "description": "Nueva descripción"
}
```

#### Eliminar proyecto
```http
DELETE /api/projects/:id
Authorization: Bearer <token>
```

### Notificaciones (requieren autenticación)

#### Obtener notificaciones
```http
GET /api/notifications
Authorization: Bearer <token>
```

#### Crear notificación
```http
POST /api/notifications
Authorization: Bearer <token>
Content-Type: application/json

{
  "type": "info",
  "message": "Mensaje de notificación"
}
```

#### Marcar como leída
```http
PUT /api/notifications/:id/read
Authorization: Bearer <token>
```

## Estados de Tareas

- `pending` - Pendiente
- `in_progress` - En progreso
- `done` - Completada

## Estructura del Proyecto

```
task-microservices/
├── api-gateway/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── server.js
│   ├── Dockerfile
│   └── package.json
├── auth-service/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── server.js
│   ├── Dockerfile
│   └── package.json
├── tasks-service/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── server.js
│   ├── Dockerfile
│   └── package.json
├── projects-service/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── server.js
│   ├── Dockerfile
│   └── package.json
├── notifications-service/
│   ├── src/
│   │   └── server.js
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Variables de Entorno

Las variables de entorno están configuradas en el `docker-compose.yml`. Para producción, modifica:

- `JWT_SECRET` - Clave secreta para firmar tokens JWT (IMPORTANTE: cambiar en producción)
- `JWT_EXPIRES_IN` - Tiempo de expiración de tokens (default: 7d)

## Tecnologías Utilizadas

- Node.js 18
- Express.js
- MongoDB con Mongoose
- JWT (jsonwebtoken)
- bcryptjs para hash de contraseñas
- Docker y Docker Compose
- Axios para comunicación entre servicios

## Health Checks

Cada servicio expone un endpoint de health check:

```http
GET /health
```

Respuesta:
```json
{
  "status": "OK",
  "service": "nombre-del-servicio"
}
```

