# Taller Mecánico · Frontend (Angular 22)

Maqueta completa de las 8 pantallas del prototipo, con datos de ejemplo. Su trabajo es **conectarla** al backend.

## Requisitos
- Node.js 24.15 o superior de la serie 24 (también sirve 22.22.3+ o 26+)
- No hace falta instalar Angular CLI global: los comandos usan la del proyecto

## Ejecutar
```
npm install
npm start
```
Abrir http://localhost:4200

## Qué hay
- `layout/` menú lateral y cabecera (el menú cambia según el rol)
- `features/` una carpeta por pantalla: login, dashboard, clientes, repuestos, servicios, usuarios, ordenes, reportes
- `core/` sesión y permisos: `auth.service.ts` (login y token), `auth.interceptor.ts` (token en cada petición y aviso de sesión expirada), `auth.guard.ts` y `rol.guard.ts` (rutas protegidas)

El login, clientes y vehículos, repuestos, servicios y usuarios ya usan el backend (debe estar levantado en `http://localhost:8080`). El resto de pantallas todavía muestra datos de ejemplo.

En repuestos, servicios y usuarios, crear, editar y desactivar es solo del Administrador.

## Usuarios de prueba
Los que carga el script `scripts/datos_iniciales.sql` del backend (admin, recepcion y mecanico).
