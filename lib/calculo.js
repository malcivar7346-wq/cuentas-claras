// Lógica de reparto. Trabaja en centavos enteros para evitar errores de redondeo.

export class ErrorDatos extends Error {}

const MAX_PERSONAS = 20;
const MAX_GASTOS = 200;

export function validar(datos) {
  if (!datos || typeof datos !== 'object') throw new ErrorDatos('No se recibieron datos.');
  const { personas, gastos } = datos;

  if (!Array.isArray(personas) || personas.length < 2)
    throw new ErrorDatos('Se necesitan al menos 2 personas.');
  if (personas.length > MAX_PERSONAS)
    throw new ErrorDatos(`El máximo es de ${MAX_PERSONAS} personas.`);
  if (personas.some((p) => typeof p !== 'string' || !p.trim() || p.length > 30))
    throw new ErrorDatos('Hay nombres de personas no válidos.');
  if (new Set(personas).size !== personas.length)
    throw new ErrorDatos('Hay nombres de personas repetidos.');

  if (!Array.isArray(gastos) || gastos.length < 1)
    throw new ErrorDatos('Se necesita al menos 1 gasto.');
  if (gastos.length > MAX_GASTOS)
    throw new ErrorDatos(`El máximo es de ${MAX_GASTOS} gastos.`);

  for (const g of gastos) {
    if (!g || typeof g.monto !== 'number' || !(g.monto >= 0.01) || g.monto > 1000000)
      throw new ErrorDatos('Hay un gasto con un monto no válido.');
    if (!personas.includes(g.pagador))
      throw new ErrorDatos('Hay un gasto pagado por alguien que no está en el grupo.');
    if (!Array.isArray(g.entre) || !g.entre.length ||
        new Set(g.entre).size !== g.entre.length ||
        g.entre.some((p) => !personas.includes(p)))
      throw new ErrorDatos('Hay un gasto con participantes no válidos.');
  }
}

export function calcular({ personas, gastos }) {
  const pagado = new Map(personas.map((p) => [p, 0]));
  const consumido = new Map(personas.map((p) => [p, 0]));

  for (const g of gastos) {
    const centavos = Math.round(g.monto * 100);
    pagado.set(g.pagador, pagado.get(g.pagador) + centavos);

    // Los centavos sobrantes se reparten de uno en uno.
    const base = Math.floor(centavos / g.entre.length);
    const sobrante = centavos % g.entre.length;
    g.entre.forEach((p, i) =>
      consumido.set(p, consumido.get(p) + base + (i < sobrante ? 1 : 0)));
  }

  const saldos = personas.map((persona) => ({
    persona,
    pagado: pagado.get(persona),
    consumido: consumido.get(persona),
    saldo: pagado.get(persona) - consumido.get(persona),
  }));

  // Quien más debe le paga a quien más tiene que recibir, hasta saldar todo.
  const deudores = saldos.filter((s) => s.saldo < 0).map((s) => ({ p: s.persona, c: -s.saldo }));
  const acreedores = saldos.filter((s) => s.saldo > 0).map((s) => ({ p: s.persona, c: s.saldo }));
  const pagos = [];
  while (deudores.length && acreedores.length) {
    deudores.sort((a, b) => b.c - a.c);
    acreedores.sort((a, b) => b.c - a.c);
    const c = Math.min(deudores[0].c, acreedores[0].c);
    pagos.push({ de: deudores[0].p, para: acreedores[0].p, monto: c / 100 });
    deudores[0].c -= c;
    acreedores[0].c -= c;
    if (!deudores[0].c) deudores.shift();
    if (!acreedores[0].c) acreedores.shift();
  }

  const total = [...pagado.values()].reduce((a, b) => a + b, 0);
  return {
    total: total / 100,
    saldos: saldos.map((s) => ({
      persona: s.persona,
      pagado: s.pagado / 100,
      consumido: s.consumido / 100,
      saldo: s.saldo / 100,
    })),
    pagos,
  };
}
