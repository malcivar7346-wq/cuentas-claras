# Cuentas Claras

Aplicación web (SaaS) para dividir gastos en grupo. La interfaz está en `public/` y el cálculo se hace en una función serverless, `api/calcular.js`. No usa dependencias externas ni necesita claves.

## Probar en la computadora

Requiere Node.js 20 o superior.

```
npm run local    # abre http://localhost:3000
npm test         # ejecuta las pruebas
```

## Publicar en Vercel

1. En GitHub, crea un repositorio nuevo llamado `cuentas-claras`.
2. En el repositorio vacío, elige **uploading an existing file** y arrastra **el contenido** de esta carpeta. `package.json`, `api`, `lib` y `public` deben quedar en la raíz. Confirma con **Commit changes**.
3. Entra a https://vercel.com con tu cuenta de GitHub, elige **Add New > Project** e importa el repositorio.
4. Deja **Framework Preset** en **Other**, no cambies nada más y pulsa **Deploy**.
5. Abre el dominio que te asigna Vercel, pulsa **Cargar ejemplo** y luego **Calcular cuentas**. El recibo debe decir "Calculado en la nube de Vercel".

Comprueba el enlace en una ventana de incógnito: tu profesor debe poder abrirlo sin iniciar sesión.

## Archivos

| Ruta | Función |
|---|---|
| `public/` | Interfaz: HTML, CSS y JavaScript |
| `api/calcular.js` | Función serverless, ruta `/api/calcular` |
| `lib/calculo.js` | Validación y reparto de gastos |
| `pruebas/` | Pruebas automáticas |
| `local/servidor.js` | Servidor para probar en la computadora |
