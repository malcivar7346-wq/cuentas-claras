const $ = (id) => document.getElementById(id);
const CLAVE = 'cuentas-claras';
const dinero = (n) => (n < 0 ? '-' : '') + '$' + Math.abs(n).toFixed(2);

let estado = { personas: [], gastos: [] };

/* ---------- Utilidades ---------- */
function crear(etiqueta, props = {}, ...hijos) {
  const el = Object.assign(document.createElement(etiqueta), props);
  el.append(...hijos);
  return el;
}

function avisar(texto, esError = false) {
  $('aviso').textContent = texto;
  $('aviso').className = esError ? 'error' : '';
}

function esValido(e) {
  return e && Array.isArray(e.personas) && Array.isArray(e.gastos) &&
    e.personas.every((p) => typeof p === 'string') &&
    e.gastos.every((g) => g && typeof g.concepto === 'string' && typeof g.monto === 'number' &&
      e.personas.includes(g.pagador) && Array.isArray(g.entre) &&
      g.entre.every((p) => e.personas.includes(p)));
}

/* ---------- Guardar y compartir ---------- */
function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch { /* sin almacenamiento */ }
}

function codificar(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

function decodificar(txt) {
  const bin = atob(txt.replaceAll('-', '+').replaceAll('_', '/'));
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
}

function cargar() {
  try {
    if (location.hash.startsWith('#g=')) {
      const e = decodificar(location.hash.slice(3));
      history.replaceState(null, '', location.pathname);
      if (esValido(e)) { estado = e; guardar(); return; }
    }
  } catch { avisar('El enlace compartido está incompleto.', true); }
  try {
    const e = JSON.parse(localStorage.getItem(CLAVE));
    if (esValido(e)) estado = e;
  } catch { /* datos guardados dañados: se empieza vacío */ }
}

/* ---------- Pantalla ---------- */
function resultadoVacio() {
  $('resultado').replaceChildren(crear('p', {
    className: 'vacio',
    textContent: 'Agrega al menos dos personas y un gasto. Después pulsa «Calcular cuentas».',
  }));
}

function pintar() {
  const { personas, gastos } = estado;

  $('personas').replaceChildren(...personas.map((p) => {
    const quitar = crear('button', { type: 'button', className: 'quitar', textContent: '×', ariaLabel: `Quitar a ${p}` });
    quitar.onclick = () => {
      if (gastos.some((g) => g.pagador === p || g.entre.includes(p)))
        return avisar(`${p} aparece en un gasto. Quita primero ese gasto.`, true);
      estado.personas = personas.filter((x) => x !== p);
      cambiar();
    };
    return crear('li', {}, p, quitar);
  }));

  const anterior = $('pagador').value;
  $('pagador').replaceChildren(...personas.map((p) => crear('option', { value: p, textContent: p })));
  if (personas.includes(anterior)) $('pagador').value = anterior;

  $('entre').replaceChildren(...personas.map((p) =>
    crear('label', {}, crear('input', { type: 'checkbox', value: p, checked: true }), p)));

  $('gastos').replaceChildren(...gastos.map((g, i) => {
    const quitar = crear('button', { type: 'button', className: 'quitar', textContent: '×', ariaLabel: `Quitar ${g.concepto}` });
    quitar.onclick = () => { estado.gastos.splice(i, 1); cambiar(); };
    const entre = g.entre.length === personas.length ? 'todos' : g.entre.join(', ');
    return crear('li', {},
      crear('div', {}, g.concepto, crear('small', { textContent: `Pagó ${g.pagador}, entre ${entre}` })),
      crear('span', { className: 'monto', textContent: dinero(g.monto) }),
      quitar);
  }));

  $('b-gasto').disabled = personas.length < 2;
  $('calcular').disabled = personas.length < 2 || !gastos.length;
}

function cambiar() {
  guardar();
  avisar('');
  pintar();
  resultadoVacio();
}

function linea(texto, monto, clase = '') {
  return crear('div', { className: 'linea' }, crear('span', { textContent: texto }),
    crear('span', { className: `monto ${clase}`, textContent: dinero(monto) }));
}

function mostrar(r) {
  const total = linea('Total gastado', r.total);
  total.classList.add('total');
  $('resultado').replaceChildren(
    total,
    crear('h3', { textContent: 'Quién le paga a quién' }),
    ...(r.pagos.length
      ? r.pagos.map((p) => linea(`${p.de} → ${p.para}`, p.monto))
      : [crear('p', { textContent: 'Nadie debe nada.' })]),
    crear('h3', { textContent: 'Saldo de cada persona' }),
    ...r.saldos.map((s) => linea(s.persona, s.saldo, s.saldo > 0 ? 'favor' : s.saldo < 0 ? 'contra' : '')),
    crear('p', {
      className: 'pie',
      textContent: (r.region === 'local' ? 'Calculado en el servidor local' : `Calculado en la nube de Vercel, región ${r.region}`) +
        `, ${new Date(r.fecha).toLocaleString('es-EC')}`,
    }),
  );
}

/* ---------- Eventos ---------- */
$('f-persona').onsubmit = (ev) => {
  ev.preventDefault();
  const nombre = $('nombre').value.trim();
  if (!nombre) return;
  if (estado.personas.some((p) => p.toLowerCase() === nombre.toLowerCase()))
    return avisar(`${nombre} ya está en el grupo.`, true);
  if (estado.personas.length >= 20) return avisar('El máximo es de 20 personas.', true);
  estado.personas.push(nombre);
  ev.target.reset();
  cambiar();
  $('nombre').focus();
};

$('f-gasto').onsubmit = (ev) => {
  ev.preventDefault();
  const concepto = $('concepto').value.trim();
  const entre = [...$('entre').querySelectorAll('input:checked')].map((c) => c.value);
  if (!concepto) return avisar('Escribe en qué se gastó.', true);
  if (!entre.length) return avisar('Marca al menos una persona para dividir el gasto.', true);
  estado.gastos.push({ concepto, monto: Number($('monto').value), pagador: $('pagador').value, entre });
  $('concepto').value = '';
  $('monto').value = '';
  cambiar();
  $('concepto').focus();
};

$('calcular').onclick = async () => {
  $('calcular').disabled = true;
  avisar('Calculando…');
  try {
    const resp = await fetch('/api/calcular', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(estado),
    });
    const r = await resp.json();
    if (!resp.ok) throw new Error(r.error);
    mostrar(r);
    avisar('');
  } catch (e) {
    const sinRed = e instanceof TypeError || e instanceof SyntaxError;
    avisar(sinRed ? 'No se pudo conectar con el servidor. Inténtalo otra vez.' : e.message, true);
  } finally {
    $('calcular').disabled = false;
  }
};

$('compartir').onclick = async () => {
  const url = `${location.origin}${location.pathname}#g=${codificar(estado)}`;
  try {
    await navigator.clipboard.writeText(url);
    avisar('Enlace copiado. Quien lo abra verá estos gastos.');
  } catch { prompt('Copia este enlace:', url); }
};

$('limpiar').onclick = () => {
  if (estado.personas.length && !confirm('Se borrarán las personas y los gastos. ¿Continuar?')) return;
  estado = { personas: [], gastos: [] };
  cambiar();
};

$('ejemplo').onclick = () => {
  if (estado.personas.length && !confirm('El ejemplo reemplazará los datos actuales. ¿Continuar?')) return;
  const todos = ['Ana', 'Luis', 'Marta', 'Diego'];
  estado = {
    personas: todos,
    gastos: [
      { concepto: 'Hospedaje', monto: 120, pagador: 'Ana', entre: [...todos] },
      { concepto: 'Gasolina', monto: 35.5, pagador: 'Luis', entre: [...todos] },
      { concepto: 'Cena', monto: 48.75, pagador: 'Marta', entre: ['Ana', 'Marta', 'Diego'] },
    ],
  };
  cambiar();
};

cargar();
pintar();
resultadoVacio();
