

import http, { IncomingMessage, ServerResponse } from 'http';
import { createReadStream, existsSync } from 'fs';
import { createServer } from 'http';
import { join } from 'path';

/* Servidor REST */
const PORT = 3000;
const HOST = 'localhost';

type User = {
  id_user: number;
  name: string;
};

let id_user = 1;
const users: User[] = [];

function handleUsers(req: IncomingMessage, res: ServerResponse, id?: number) {
  const { method } = req;

  // Para problema de CORS
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:8080');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }
  if (method === "GET") {
    if (id !== undefined) {
      const user = users.find(u => u.id_user === id);
      if (user) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(user));
      } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: "Usuario no encontrado" }));
      }
    } else {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(users));
    }
  }
  else if (method === "POST") {
    let body = "";
    req.on("data", (chunk: Buffer) => { body += chunk.toString(); });
    req.on("end", () => {
      try {
        const newUser = JSON.parse(body);
        if (!newUser.name) throw new Error();
        const user: User = { id_user: id_user++, name: newUser.name };
        users.push(user);
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(user));
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: "JSON inválido o falta 'name'" }));
      }
    });
  }
  else if (method === "PUT" && id !== undefined) {
    let body = "";
    req.on("data", (chunk: Buffer) => { body += chunk.toString(); });
    req.on("end", () => {
      try {
        const data = JSON.parse(body);
        const user = users.find(u => u.id_user === id);
        if (!user) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: "Usuario no encontrado" }));
          return;
        }
        if (typeof data.name === 'string') user.name = data.name;
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(user));
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: "JSON inválido" }));
      }
    });
  }
  else if (method === "DELETE" && id !== undefined) {
    const idx = users.findIndex(u => u.id_user === id);
    if (idx !== -1) {
      const deleted = users.splice(idx, 1)[0];
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(deleted));
    } else {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: "Usuario no encontrado" }));
    }
  } else {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: "Método no permitido" }));
  }
}

const restHandler = (req: IncomingMessage, res: ServerResponse) => {
  const { url, method } = req;
  if (!url) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: "URL requerida" }));
    return;
  }

  // Rutas: /usuarios y /usuarios/:id
  if (url.startsWith('/usuarios')) {
    const parts = url.split('/').filter(Boolean);
    let id;
    if (parts.length === 2) {
      id = parseInt(parts[1], 10);
      if (isNaN(id)) id = undefined;
    }
    return handleUsers(req, res, id);
  }
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ message: "No encontrado" }));
};

const restServer = http.createServer(restHandler);

restServer.on('request', (req: IncomingMessage, res: ServerResponse) => {
  const { method, url, httpVersion } = req;
  console.log(`Recibimos una request: ${JSON.stringify({ method, url, httpVersion })}`);
});

restServer.listen(PORT, HOST, () => {
  console.log(`REST Server listening at http://${HOST}:${PORT}`);
});

/* Servidor HTML */
const HTML_PORT = 8080;
const HTML_HOST = 'localhost';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = join(__filename, '..');
const HTML_FILE = join(__dirname, '..', 'client', 'index.html');

const htmlHandler = (req: IncomingMessage, res: ServerResponse) => {
  if (req.url === '/' || req.url === '/index.html') {
    if (existsSync(HTML_FILE)) {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      createReadStream(HTML_FILE).pipe(res);
    } else {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('index.html no encontrado');
    }
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('No encontrado');
  }
};

const htmlServer = createServer(htmlHandler);
htmlServer.listen(HTML_PORT, HTML_HOST, () => {
  console.log(`Servidor HTML escuchando en http://${HTML_HOST}:${HTML_PORT}`);
});
