# Taller Mecánico · Frontend (Angular 17)

Maqueta completa de las 8 pantallas del prototipo, con datos de ejemplo. Su trabajo es **conectarla** al backend.

## Requisitos
- Node.js 20 LTS (mínimo 18.13). Con nvm: `nvm install 20` y `nvm use 20`
- Angular CLI 17: `npm install -g @angular/cli@17`

## Ejecutar
```
npm install
ng serve
```
Abrir http://localhost:4200

## Qué hay
- `layout/` menú lateral y cabecera (el menú cambia según el rol)
- `features/` una carpeta por pantalla: login, dashboard, clientes, repuestos, ordenes, reportes
- `core/` **lo que deben completar** (cada archivo tiene un TODO):
  - `auth.service.ts`: login contra el backend y guardar el token
  - `auth.interceptor.ts`: agregar el token a cada petición
  - `auth.guard.ts` y `rol.guard.ts`: proteger las rutas

## Usuarios de prueba
Los que cargó el script `datos_iniciales_semana4.sql` del backend (admin, recepcion y mecanico).

## Tarea de la semana 5
1. Conectar el login y guardar el token.
2. Interceptor y guards por rol.
3. Clientes: listar, buscar y crear desde el backend, con validaciones.
