# FitZone Web

Frontend de **FitZone**, una aplicación de gestión de gimnasio hecha con **Angular**.
Se conecta a una API REST en Spring Boot (repositorio del back aparte).

## Tecnologías

- Angular 22 (con SSR)
- TypeScript
- Bootstrap 5
- Vitest para los tests

## Funcionalidades

La aplicación tiene tres roles, cada uno con su propio menú:

- **Admin**: gestión de socios, usuarios, planes, actividades, cuotas, morosos, accesos e informes.
- **Recepción**: torno de entrada, aforo del gimnasio, cuotas, socios y morosos.
- **Socio**: ficha personal, cuotas, actividades y reservas.

Además hay una página pública de inicio y un login. Las rutas están protegidas por rol.

## Requisitos

- Node.js y npm
- El back (API de Spring Boot) arrancado en `http://localhost:8080`

## Instalación y uso

```bash
cd FitZoneWeb
npm install
npm start
```

Después abre `http://localhost:4200` en el navegador.

En desarrollo, las peticiones a `/api` se redirigen al back mediante `proxy.conf.json`.

## Scripts

| Comando         | Descripción                          |
| --------------- | ------------------------------------ |
| `npm start`     | Arranca el servidor de desarrollo    |
| `npm run build` | Genera la build en `dist/`           |
| `npm test`      | Ejecuta los tests                    |

## Estructura

```
FitZoneWeb/src/app/
├── components/    # Componentes reutilizables
├── pages/         # Páginas de la aplicación
├── layouts/       # Menús de cada rol
├── service/       # Servicios que llaman a la API
├── guards/        # Protección de rutas por rol
├── interceptors/  # Añade el token a las peticiones
├── dto/           # Objetos de petición/respuesta
├── interface/     # Interfaces
└── utils/         # Funciones de ayuda
```

## Configuración

La URL de la API se define en `src/environments/`:

- `environment.development.ts` → desarrollo
- `environment.ts` → producción
