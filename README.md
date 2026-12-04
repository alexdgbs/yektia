# Yektia

Directorio médico: busca especialistas, revisa su perfil, disponibilidad y
precio, y solicita una cita. El frontend es React 19 + Vite; el backend es
Express + Mongoose (MongoDB) con Socket.IO para actualizar comentarios,
valoraciones y agendas en tiempo real.

## Estructura

- `src/`: frontend (páginas, componentes, servicios REST y Socket.IO).
- `backend/`: API REST, Socket.IO y modelos de MongoDB.
- `.github/workflows/quality.yml`: valida ESLint y el build del frontend.

## Frontend

Requisitos: Node.js 22.12 o posterior y npm.

```bash
npm ci
npm run dev
```

### Variables de entorno (frontend)

Crea un archivo `.env` en la raíz con estas variables:

```env
VITE_API_REST=https://yektia.onrender.com/api
VITE_SOCKET_URL=https://yektia.onrender.com
VITE_GOOGLE_CLIENT_ID=
```

`VITE_GOOGLE_CLIENT_ID` es el client ID web de Google, se crea en Google Cloud Console.

Comandos del frontend:

```bash
npm run dev
npm run lint
npm run build
npm run preview
```

## Backend

Requisitos: Node.js 22.12 o posterior, npm y una base MongoDB.

```bash
cd backend
npm ci
npm run dev
```

### Variables de entorno (backend)

Crea `backend/.env` con:

```env
MONGO_URI=
FRONTEND_URL=http://localhost:5173
GOOGLE_CLIENT_ID=
```

`MONGO_URI` es la cadena de conexión de MongoDB y `GOOGLE_CLIENT_ID` el client ID web de Google.

El servidor escucha en `http://localhost:5000` y expone la API en `/api`
(`GET /api/health`, `GET /api/medicos`, `GET /api/medicos/:id`, entre otros)
y la documentación en `/api/docs`.

Comandos del backend:

```bash
npm run dev
npm start
npm test
```

### Solicitud médica y rol admin

Para aparecer en el directorio, un médico crea su cuenta con Google y envía
una solicitud médica con su cédula y documentos. Un usuario con rol `admin`
revisa la solicitud y la aprueba, la rechaza o pide cambios. Solo con la solicitud
aprobada el perfil queda publicado con `verificationStatus: "verified"`.

### Límite de uso

Las rutas de interacción (valorar, comentar, agendar, solicitudes) tienen un
límite de 12 solicitudes por minuto y ruta por usuario o IP. Al superarlo la
API responde 429.

## Sesiones

La cookie de sesión se llama `yektia_session` (`__Host-yektia_session` en
producción).
