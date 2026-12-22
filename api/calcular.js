// Función serverless: Vercel la publica en la ruta /api/calcular
import { validar, calcular, ErrorDatos } from '../lib/calculo.js';

// VERCEL_REGION solo existe cuando el código corre en los servidores de Vercel.
const region = () => process.env.VERCEL_REGION || 'local';

export function GET() {
  return Response.json({ servicio: 'Cuentas Claras', estado: 'activo', region: region() });
}

export async function POST(request) {
  let datos;
  try {
    datos = await request.json();
  } catch {
    return Response.json({ error: 'El cuerpo debe ser JSON válido.' }, { status: 400 });
  }
  try {
    validar(datos);
    return Response.json({
      ...calcular(datos),
      region: region(),
      fecha: new Date().toISOString(),
    });
  } catch (e) {
    if (e instanceof ErrorDatos) return Response.json({ error: e.message }, { status: 400 });
    console.error(e);
    return Response.json({ error: 'Error interno del servidor.' }, { status: 500 });
  }
}
