# Arquitectura C4 - Task Microservices

## Nivel 1: Diagrama de Contexto

Muestra el sistema y sus interacciones con usuarios y sistemas externos.

```mermaid
C4Context
    title Diagrama de Contexto - Sistema de Gestión de Tareas

    Person(user, "Usuario", "Persona que gestiona sus tareas y proyectos")
    
    System(taskSystem, "Task Management System", "Permite a los usuarios gestionar tareas, proyectos y recibir notificaciones")
    
    System_Ext(emailSystem, "Sistema de Email", "Servicio externo de envío de emails (futuro)")
    System_Ext(pushSystem, "Push Notifications", "Servicio de notificaciones push (futuro)")

    Rel(user, taskSystem, "Usa", "HTTPS/JSON")
    Rel(taskSystem, emailSystem, "Envía emails", "SMTP")
    Rel(taskSystem, pushSystem, "Envía notificaciones", "API")

    UpdateLayoutConfig($c4ShapeInRow="2", $c4BoundaryInRow="1")
```

## Nivel 2: Diagrama de Contenedores

Muestra los contenedores (aplicaciones/servicios) que componen el sistema.

```mermaid
C4Container
    title Diagrama de Contenedores - Task Microservices

    Person(user, "Usuario", "Gestiona tareas y proyectos")

    System_Boundary(taskSystem, "Task Management System") {
        Container(frontend, "Frontend SPA", "HTML/CSS/JS", "Interfaz de usuario para interactuar con el sistema")
        
        Container(gateway, "API Gateway", "Node.js/Express", "Punto de entrada único. Valida JWT y enruta peticiones")
        
        Container(authService, "Auth Service", "Node.js/Express", "Gestiona autenticación, registro y usuarios")
        
        Container(tasksService, "Tasks Service", "Node.js/Express", "CRUD de tareas con estados")
        
        Container(projectsService, "Projects Service", "Node.js/Express", "CRUD de proyectos")
        
        Container(notifService, "Notifications Service", "Node.js/Express", "Gestiona y simula notificaciones")
        
        ContainerDb(authDb, "Auth Database", "MongoDB", "Almacena usuarios y credenciales")
        
        ContainerDb(tasksDb, "Tasks Database", "MongoDB", "Almacena tareas")
        
        ContainerDb(projectsDb, "Projects Database", "MongoDB", "Almacena proyectos")
    }

    Rel(user, frontend, "Usa", "HTTPS")
    Rel(frontend, gateway, "Consume API", "HTTP/JSON")
    
    Rel(gateway, authService, "Redirige /auth/*", "HTTP")
    Rel(gateway, tasksService, "Redirige /tasks/*", "HTTP")
    Rel(gateway, projectsService, "Redirige /projects/*", "HTTP")
    Rel(gateway, notifService, "Redirige /notifications/*", "HTTP")
    
    Rel(authService, authDb, "Lee/Escribe", "Mongoose")
    Rel(tasksService, tasksDb, "Lee/Escribe", "Mongoose")
    Rel(projectsService, projectsDb, "Lee/Escribe", "Mongoose")

    UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

## Nivel 3: Diagrama de Componentes

### API Gateway - Componentes

```mermaid
C4Component
    title Diagrama de Componentes - API Gateway

    Container_Boundary(gateway, "API Gateway") {
        Component(server, "Express Server", "server.js", "Inicializa Express y middleware")
        
        Component(authMiddleware, "Auth Middleware", "middleware/auth.js", "Valida tokens JWT y extrae info del usuario")
        
        Component(routes, "Router", "routes/index.js", "Define rutas y aplica middleware de autenticación")
        
        Component(proxyController, "Proxy Controller", "controllers/proxyController.js", "Redirige peticiones a microservicios usando Axios")
    }

    Container(authService, "Auth Service", "Node.js", "Servicio de autenticación")
    Container(tasksService, "Tasks Service", "Node.js", "Servicio de tareas")
    Container(projectsService, "Projects Service", "Node.js", "Servicio de proyectos")

    Rel(server, routes, "Usa")
    Rel(routes, authMiddleware, "Aplica a rutas protegidas")
    Rel(routes, proxyController, "Invoca")
    Rel(proxyController, authService, "HTTP Request", "Axios")
    Rel(proxyController, tasksService, "HTTP Request", "Axios")
    Rel(proxyController, projectsService, "HTTP Request", "Axios")
```

### Auth Service - Componentes

```mermaid
C4Component
    title Diagrama de Componentes - Auth Service

    Container_Boundary(authService, "Auth Service") {
        Component(server, "Express Server", "server.js", "Inicializa Express y conecta MongoDB")
        
        Component(authRoutes, "Auth Routes", "routes/authRoutes.js", "Define endpoints: /register, /login, /profile")
        
        Component(authController, "Auth Controller", "controllers/authController.js", "Lógica de registro, login y perfil")
        
        Component(userModel, "User Model", "models/User.js", "Schema de usuario con bcrypt para passwords")
        
        Component(tokenUtil, "Token Utility", "utils/generateToken.js", "Genera y verifica tokens JWT")
    }

    ContainerDb(authDb, "Auth MongoDB", "MongoDB", "Base de datos de usuarios")

    Rel(server, authRoutes, "Monta rutas")
    Rel(authRoutes, authController, "Invoca")
    Rel(authController, userModel, "CRUD usuarios")
    Rel(authController, tokenUtil, "Genera JWT")
    Rel(userModel, authDb, "Mongoose queries")
```

### Tasks Service - Componentes

```mermaid
C4Component
    title Diagrama de Componentes - Tasks Service

    Container_Boundary(tasksService, "Tasks Service") {
        Component(server, "Express Server", "server.js", "Inicializa Express y conecta MongoDB")
        
        Component(taskRoutes, "Task Routes", "routes/taskRoutes.js", "Define endpoints CRUD de tareas")
        
        Component(taskController, "Task Controller", "controllers/taskController.js", "Lógica CRUD: crear, leer, actualizar, eliminar")
        
        Component(taskModel, "Task Model", "models/Task.js", "Schema: title, description, status, userId, projectId")
        
        Component(validateUtil, "Validate Utility", "utils/validateUser.js", "Valida userId y ownership de tareas")
    }

    ContainerDb(tasksDb, "Tasks MongoDB", "MongoDB", "Base de datos de tareas")

    Rel(server, taskRoutes, "Monta rutas")
    Rel(taskRoutes, taskController, "Invoca")
    Rel(taskController, validateUtil, "Valida usuario")
    Rel(taskController, taskModel, "CRUD tareas")
    Rel(taskModel, tasksDb, "Mongoose queries")
```

### Projects Service - Componentes

```mermaid
C4Component
    title Diagrama de Componentes - Projects Service

    Container_Boundary(projectsService, "Projects Service") {
        Component(server, "Express Server", "server.js", "Inicializa Express y conecta MongoDB")
        
        Component(projectRoutes, "Project Routes", "routes/projectRoutes.js", "Define endpoints CRUD de proyectos")
        
        Component(projectController, "Project Controller", "controllers/projectController.js", "Lógica CRUD de proyectos")
        
        Component(projectModel, "Project Model", "models/Project.js", "Schema: name, description, ownerId")
        
        Component(validateUtil, "Validate Utility", "utils/validateOwner.js", "Valida ownerId y permisos")
    }

    ContainerDb(projectsDb, "Projects MongoDB", "MongoDB", "Base de datos de proyectos")

    Rel(server, projectRoutes, "Monta rutas")
    Rel(projectRoutes, projectController, "Invoca")
    Rel(projectController, validateUtil, "Valida propietario")
    Rel(projectController, projectModel, "CRUD proyectos")
    Rel(projectModel, projectsDb, "Mongoose queries")
```

## Diagrama de Secuencia - Flujo de Autenticación

```mermaid
sequenceDiagram
    autonumber
    participant U as Usuario
    participant F as Frontend
    participant G as API Gateway
    participant A as Auth Service
    participant DB as Auth MongoDB

    U->>F: Ingresa credenciales
    F->>G: POST /api/auth/login
    G->>A: POST /login (proxy)
    A->>DB: findOne({ email })
    DB-->>A: Usuario encontrado
    A->>A: Verificar password (bcrypt)
    A->>A: Generar JWT
    A-->>G: { token, user }
    G-->>F: { token, user }
    F->>F: Guardar token en localStorage
    F-->>U: Redirigir a dashboard
```

## Diagrama de Secuencia - Crear Tarea

```mermaid
sequenceDiagram
    autonumber
    participant U as Usuario
    participant F as Frontend
    participant G as API Gateway
    participant T as Tasks Service
    participant DB as Tasks MongoDB

    U->>F: Crea nueva tarea
    F->>G: POST /api/tasks<br/>Authorization: Bearer {token}
    G->>G: Validar JWT
    G->>G: Extraer userId del token
    G->>T: POST / <br/>x-user-id: {userId}
    T->>T: Validar userId
    T->>DB: Task.create({ title, userId, ... })
    DB-->>T: Tarea creada
    T-->>G: { success: true, data: task }
    G-->>F: { success: true, data: task }
    F-->>U: Mostrar tarea creada
```

## Diagrama de Despliegue (Docker)

```mermaid
C4Deployment
    title Diagrama de Despliegue - Docker Compose

    Deployment_Node(docker, "Docker Host", "Docker Engine") {
        Deployment_Node(network, "microservices-network", "Docker Bridge Network") {
            
            Container(gateway, "api-gateway", "Node.js Container", "Puerto 8000:8000")
            
            Container(auth, "auth-service", "Node.js Container", "Puerto interno 3001")
            Container(authMongo, "auth-mongo", "MongoDB 7", "Volume: auth-mongo-data")
            
            Container(tasks, "tasks-service", "Node.js Container", "Puerto interno 3002")
            Container(tasksMongo, "tasks-mongo", "MongoDB 7", "Volume: tasks-mongo-data")
            
            Container(projects, "projects-service", "Node.js Container", "Puerto interno 3003")
            Container(projectsMongo, "projects-mongo", "MongoDB 7", "Volume: projects-mongo-data")
            
            Container(notif, "notifications-service", "Node.js Container", "Puerto interno 3004")
        }
    }

    Rel(gateway, auth, "HTTP")
    Rel(gateway, tasks, "HTTP")
    Rel(gateway, projects, "HTTP")
    Rel(gateway, notif, "HTTP")
    Rel(auth, authMongo, "MongoDB Protocol")
    Rel(tasks, tasksMongo, "MongoDB Protocol")
    Rel(projects, projectsMongo, "MongoDB Protocol")
```

## Vista General Simplificada

```mermaid
flowchart TB
    subgraph Cliente
        FE[Frontend SPA<br/>HTML/CSS/JS]
    end

    subgraph Docker["Docker Compose Environment"]
        GW[API Gateway<br/>:8000]
        
        subgraph Auth["Auth Service"]
            AS[auth-service<br/>:3001]
            AMD[(auth-mongo)]
        end
        
        subgraph Tasks["Tasks Service"]
            TS[tasks-service<br/>:3002]
            TMD[(tasks-mongo)]
        end
        
        subgraph Projects["Projects Service"]
            PS[projects-service<br/>:3003]
            PMD[(projects-mongo)]
        end
        
        subgraph Notifications["Notifications Service"]
            NS[notifications-service<br/>:3004]
        end
    end

    FE -->|HTTP :8000| GW
    GW -->|/api/auth/*| AS
    GW -->|/api/tasks/*| TS
    GW -->|/api/projects/*| PS
    GW -->|/api/notifications/*| NS
    
    AS --> AMD
    TS --> TMD
    PS --> PMD

    style GW fill:#6366f1,color:#fff
    style AS fill:#10b981,color:#fff
    style TS fill:#f59e0b,color:#fff
    style PS fill:#3b82f6,color:#fff
    style NS fill:#8b5cf6,color:#fff
```

