# Cuentas Claras

Aplicación web (SaaS) para dividir gastos en grupo. La interfaz está en `public/` y el cálculo se hace en una función serverless, `api/calcular.js`. No usa dependencias externas ni necesita claves.

**Abrir la aplicación:** https://cuentas-claras-eight-iota.vercel.app

## Probar en la computadora

Requiere Node.js 20 o superior.

```
npm run local    # abre http://localhost:3000
npm test         # ejecuta las pruebas
```

## Publicar en Vercel

Se puede importar este repositorio desde Vercel (Framework Preset: Other) o subir el proyecto en un ZIP en https://vercel.com/drop. No hace falta configurar nada más.

## Archivos

| Ruta | Función |
|---|---|
| `public/` | Interfaz: HTML, CSS y JavaScript |
| `api/calcular.js` | Función serverless, ruta `/api/calcular` |
| `lib/calculo.js` | Validación y reparto de gastos |
| `pruebas/` | Pruebas automáticas |
| `local/servidor.js` | Servidor para probar en la computadora |
