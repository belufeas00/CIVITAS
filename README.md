# CIVITAS

Plataforma web y app Android con información electoral y legislativa de la Argentina: elecciones, candidatos,
propuestas, votaciones del Congreso, leyes y un test de afinidad por tema.

Sitio: https://civitas-tesis.vercel.app

## Estructura

```
backend/           API REST (NestJS, Prisma, PostgreSQL)
web/               Sitio web y panel de administración (React, Vite)
mobile/            App Android (React Native, Expo)
packages/shared/   Tipos, reglas y cliente de la API que comparten la web y la app
```

## Tecnologías

TypeScript, React 19, React Native 0.86, Expo 57, NestJS 10, Prisma 6, PostgreSQL 16, Firebase Authentication y Expo Push.

## Requisitos

Node.js 22 o superior, Docker y un proyecto de Firebase. Las variables de entorno están en los archivos `.env.example` de
cada carpeta.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias |
| `npm run build:shared` | Compila el paquete compartido |
| `npm run db:up` | Levanta PostgreSQL |
| `npm run --workspace backend -- prisma migrate deploy` | Crea las tablas |
| `npm run --workspace backend -- prisma db seed` | Carga los datos básicos |
| `npm run dev:backend` | Levanta la API |
| `npm run dev:web` | Levanta la web |
| `npm run dev:mobile` | Levanta la app |
| `npm test` | Revisa los tipos y corre las pruebas unitarias |
| `npm run test:e2e` | Corre las pruebas de integración |
