# Taller Mecánico · Frontend (Angular 22)

Aplicación web del taller: acompaña cada servicio desde el ingreso del vehículo hasta la entrega. Parte de la maqueta del profesor, conectada al backend ([taller-mecanico-backend](https://github.com/wilmargaribaldi/taller-mecanico-backend)).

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

El login, clientes y vehículos, repuestos, servicios, usuarios y órdenes (listado, alta y seguimiento con diagnóstico, repuestos y cotizaciones) usan el backend, que debe estar levantado en `http://localhost:8080`. El dashboard y los reportes muestran datos de ejemplo, y los pagos y el PDF están pendientes (Sprint 3).

En repuestos, servicios y usuarios, crear, editar y desactivar es solo del Administrador.

## Usuarios de prueba
Los que carga el script `scripts/datos_iniciales.sql` del backend (admin, recepcion y mecanico).
