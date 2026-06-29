# Museo de La Infamia — API

## Qué es este proyecto
Microservicio backend para el sitio "Museo de La Infamia - Terremotos Venezuela 2026". Gestiona denuncias ciudadanas: creación, consulta pública y moderación por administradores.

## Stack
- **Framework**: NestJS 11 + TypeScript
- **Validación**: class-validator + class-transformer (ValidationPipe global)
- **Documentación**: @nestjs/swagger v11 — Swagger UI auto-generado desde decoradores
- **Base de datos**: Firestore (via Firebase Admin SDK)
- **Storage**: Firebase Storage (signed URLs para upload de imágenes)
- **Auth**: Firebase Auth (verifica JWT tokens en endpoints admin)
- **Deploy**: Google Cloud Run (contenedor Docker)
- **CI/CD**: GitHub Actions (`.github/workflows/deploy.yml`)
  - Rama `development` → Cloud Run service `museo-infamia-api-dev`
  - Rama `production` → Cloud Run service `museo-infamia-api`

## Repos relacionados
| Repo | Propósito |
|---|---|
| `CarlosArdilaP/museo-infamia-frontend` | React frontend en Firebase Hosting |
| `CarlosArdilaP/museo-infamia-infra` | Firestore/Storage rules + Firebase config |

## Estructura
```
src/
├── main.ts                        # Bootstrap: helmet, CORS, ValidationPipe, Swagger
├── app.module.ts                  # Módulo raíz
├── config/
│   └── swagger.config.ts          # Configuración Swagger separada del main
├── firebase/
│   ├── firebase.module.ts         # Módulo global (@Global)
│   └── firebase.service.ts        # Singleton: firestore, auth, storage
├── auth/
│   └── firebase-auth.guard.ts     # Guard: verifica JWT + colección /admins
├── denuncias/                     # Endpoints públicos
│   ├── denuncias.controller.ts    # GET /, POST /
│   ├── denuncias.service.ts
│   └── dto/
│       ├── create-denuncia.dto.ts
│       └── denuncia-response.dto.ts
├── admin/                         # Endpoints protegidos (requieren FirebaseAuthGuard)
│   ├── admin.controller.ts        # GET /, PATCH /:id, DELETE /:id
│   ├── admin.service.ts
│   └── dto/
│       ├── moderar-denuncia.dto.ts
│       └── denuncia-admin-response.dto.ts
└── upload/
    ├── upload.controller.ts       # POST /signed-url
    ├── upload.service.ts
    └── dto/
        └── signed-url.dto.ts
```

## Endpoints
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/api/denuncias` | — | Lista denuncias aprobadas |
| POST | `/api/denuncias` | — | Enviar nueva denuncia (queda pendiente) |
| POST | `/api/upload/signed-url` | — | Obtener URL firmada para subir imagen |
| GET | `/api/admin/denuncias` | JWT Admin | Listar por estado (pendiente/aprobada/rechazada) |
| PATCH | `/api/admin/denuncias/:id` | JWT Admin | Aprobar o rechazar denuncia |
| DELETE | `/api/admin/denuncias/:id` | JWT Admin | Eliminar denuncia |
| GET | `/api/health` | — | Health check |
| GET | `/api/docs` | — | Swagger UI |

## Modelo de datos Firestore (colección `denuncias`)
```typescript
{
  titulo: string           // máx 200 chars
  descripcion: string      // máx 5000 chars
  ubicacion: string
  fecha_incidente: string | null
  nombre: string           // 'Anónimo' si no se provee
  links: string[]          // URLs de evidencia, máx 10
  imagenes: string[]       // URLs públicas de Storage, máx 10
  estado: 'pendiente' | 'aprobada' | 'rechazada'
  creado_en: Timestamp
  moderado_en?: Timestamp
  moderado_por?: string    // UID del admin
  nota_moderacion?: string
}
```

## Autorización admin
1. El frontend envía `Authorization: Bearer <firebase_id_token>`
2. `FirebaseAuthGuard` verifica el token con `firebase.auth.verifyIdToken()`
3. Busca el UID en la colección `/admins` de Firestore
4. Si no existe el doc → 403 Forbidden

Para agregar un admin: crear un documento en Firestore `/admins/{uid}` (puede estar vacío `{}`).

## Variables de entorno
Copiar `.env.example` → `.env`. Nunca subir `.env` al repo.
```
PORT=8080
GCP_PROJECT_ID=museo-infamia-vzla
STORAGE_BUCKET=museo-infamia-vzla.firebasestorage.app
CORS_ORIGINS=http://localhost:3000,...
# GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json  # solo desarrollo local
```

## Cómo correr localmente
```bash
npm install
cp .env.example .env   # completar
npm run start:dev      # http://localhost:8080
# Swagger: http://localhost:8080/api/docs
```

## Cómo hacer build y correr con Docker
```bash
docker build -t museo-api .
docker run -p 8080:8080 --env-file .env museo-api
```

## Swagger dinámico
El Swagger se genera 100% desde decoradores en controllers y DTOs:
- Agregar un endpoint → aparece automáticamente en `/api/docs`
- Agregar una propiedad al DTO con `@ApiProperty()` → aparece en el schema
- No hay que tocar `swagger.config.ts` para nuevos endpoints

## GitHub Secrets requeridos (por environment: development / production)
```
GCP_WORKLOAD_IDENTITY_PROVIDER   # Workload Identity Federation
GCP_SERVICE_ACCOUNT              # SA email para deploy
```