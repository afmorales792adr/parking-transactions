# Parking Transactions API

API REST construida con **NestJS** y **TypeORM**, diseñada para manejar el flujo transaccional de un sistema de parqueaderos y membresías.

## Prerrequisitos

- **Node.js** (v18 o superior)
- **Docker** y **Docker Compose**
- **npm**

## Instrucciones para levantar el proyecto localmente

1. **Clonar e instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   Crea un archivo `.env` en la raíz del proyecto tomando como base el archivo `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Asegúrate de que las credenciales de base de datos coincidan con las que lanzarás en Docker.

3. **Levantar la base de datos (PostgreSQL):**
   Usa Docker Compose para levantar el contenedor de Postgres (mapeado al puerto 5438 por defecto para evitar conflictos):
   ```bash
   docker compose up -d
   ```

4. **Correr las migraciones iniciales:**
   El esquema inicial de la base de datos se crea mediante las migraciones de TypeORM. Ejecuta:
   ```bash
   npm run typeorm migration:run -- -d src/config/typeorm.config.ts
   ```

5. **Levantar el servidor:**
   - Para desarrollo:
     ```bash
     npm run start:dev
     ```
   - Para simular Serverless localmente (opcional):
     ```bash
     npm run start:offline
     ```

6. **Probar la API (Swagger):**
   Una vez levantado el servidor en local, accede a la documentación interactiva Swagger en:
   [http://localhost:3000/api/docs](http://localhost:3000/api/docs)

## Estructura y Flujos Principales

El proyecto cubre dos flujos principales bajo transacciones atómicas:

1. **Flujo A - Mensualidades:** `POST /memberships`
   Permite registrar un cliente, asociar hasta 3 vehículos y cobrar la membresía (todo bajo una misma transacción `QueryRunner`).
2. **Flujo B - Cobro por Tiempo:** `POST /parking-sessions/entry` y `POST /parking-sessions/exit`
   Manejo de entrada y salida de vehículos, bloqueo pesimista en base de datos (`SELECT ... FOR UPDATE`) para evitar doble cobro por concurrencia, y cálculo de tarifas cruzado con validación de membresías vigentes.
