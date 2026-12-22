// Solo para probar en la computadora: imita las rutas de Vercel. No se usa en la nube.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import * as api from '../api/calcular.js';

const PUERTO = 3000;
const archivos = {
  '/': ['index.html', 'text/html'],
  '/estilos.css': ['estilos.css', 'text/css'],
  '/app.js': ['app.js', 'text/javascript'],
};

http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (pathname === '/api/calcular') {
    const metodo = api[req.method];
    if (!metodo) return res.writeHead(405).end();
    const partes = [];
    for await (const p of req) partes.push(p);
    const r = await metodo(new Request(`http://localhost${req.url}`, {
      method: req.method,
      body: req.method === 'POST' ? Buffer.concat(partes) : undefined,
    }));
    res.writeHead(r.status, { 'content-type': 'application/json; charset=utf-8' });
    return res.end(await r.text());
  }
  const archivo = archivos[pathname];
  if (!archivo) return res.writeHead(404).end('No encontrado');
  res.writeHead(200, { 'content-type': `${archivo[1]}; charset=utf-8` });
  res.end(await readFile(new URL(`../public/${archivo[0]}`, import.meta.url)));
}).listen(PUERTO, () => console.log(`Cuentas Claras en http://localhost:${PUERTO}`));
