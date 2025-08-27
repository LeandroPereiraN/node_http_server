# Servidor HTTP

Servidor HTTP utilizando node con una API REST para gestión de usuarios y un servidor de archivos estáticos que sirve un html.

## Características

- Servidor API REST (puerto 3000):
  - Operaciones CRUD para usuarios
  - Implementación en TypeScript
  - CORS habilitado para localhost:8080
  - Registro de peticiones
- Servidor de archivos estáticos (puerto 8080):
  - Sirve el frontend

## Endpoints de la API

- `GET /usuarios` - Listar todos los usuarios
- `GET /usuarios/:id` - Obtener un usuario específico
- `POST /usuarios` - Crear un nuevo usuario
- `PUT /usuarios/:id` - Actualizar un usuario
- `DELETE /usuarios/:id` - Eliminar un usuario

## Configuración y Ejecución

1. Instalar dependencias:
```bash
cd server
npm install
```

2. Iniciar el servidor:
```bash
# Desde el directorio server
npm start
```

Esto iniciará:
- API REST en http://localhost:3000
- Servidor del frontend en http://localhost:8080
