import test from 'node:test';
import assert from 'node:assert/strict';
import { calcular, validar } from '../lib/calculo.js';
import { GET, POST } from '../api/calcular.js';

const enviar = (cuerpo) =>
  POST(new Request('http://localhost/api/calcular', { method: 'POST', body: cuerpo }));

test('reparte un gasto en partes iguales', () => {
  const r = calcular({
    personas: ['Ana', 'Luis'],
    gastos: [{ monto: 10, pagador: 'Ana', entre: ['Ana', 'Luis'] }],
  });
  assert.deepEqual(r.pagos, [{ de: 'Luis', para: 'Ana', monto: 5 }]);
});

test('no pierde centavos al dividir 10 entre 3', () => {
  const r = calcular({
    personas: ['A', 'B', 'C'],
    gastos: [{ monto: 10, pagador: 'A', entre: ['A', 'B', 'C'] }],
  });
  const centavos = r.saldos.reduce((s, x) => s + Math.round(x.saldo * 100), 0);
  assert.equal(centavos, 0);
  assert.equal(r.pagos.reduce((s, x) => s + Math.round(x.monto * 100), 0), 666);
});

test('los pagos dejan todos los saldos en cero (200 casos al azar)', () => {
  for (let i = 0; i < 200; i++) {
    const personas = ['A', 'B', 'C', 'D', 'E'].slice(0, 2 + (i % 4));
    const gastos = Array.from({ length: 1 + (i % 7) }, () => {
      const entre = personas.filter(() => Math.random() > 0.4);
      return {
        monto: Math.ceil(Math.random() * 10000) / 100,
        pagador: personas[Math.floor(Math.random() * personas.length)],
        entre: entre.length ? entre : personas,
      };
    });
    const r = calcular({ personas, gastos });
    const s = Object.fromEntries(r.saldos.map((x) => [x.persona, Math.round(x.saldo * 100)]));
    for (const p of r.pagos) {
      s[p.de] += Math.round(p.monto * 100);
      s[p.para] -= Math.round(p.monto * 100);
    }
    assert.ok(Object.values(s).every((v) => v === 0));
    assert.ok(r.pagos.length < personas.length);
  }
});

test('rechaza montos negativos', () => {
  assert.throws(() => validar({
    personas: ['A', 'B'],
    gastos: [{ monto: -5, pagador: 'A', entre: ['A', 'B'] }],
  }), /monto no válido/);
});

test('la API responde 400 si faltan personas', async () => {
  const r = await enviar(JSON.stringify({ personas: ['Ana'], gastos: [] }));
  assert.equal(r.status, 400);
});

test('la API responde 400 si el JSON está dañado', async () => {
  assert.equal((await enviar('{hola')).status, 400);
});

test('la API informa que está activa', async () => {
  assert.equal((await GET().json()).estado, 'activo');
});
