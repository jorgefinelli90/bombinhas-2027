import { expect, test } from 'bun:test';
import { existsSync } from 'node:fs';

const raiz = `${import.meta.dir}/..`;
const leer = (ruta) => Bun.file(`${raiz}/${ruta}`).text();

// Los archivos de js/ son scripts clásicos que dejan sus datos en window.
const w = {};
for (const f of ['icons', 'data', 'content', 'fotos', 'slides']) new Function('window', await leer(`js/${f}.js`))(w);
const { D, FOTOS, PLACES, PLANB, RECETAS, SLIDES, ZONES, ic } = w;
const variantes = Object.entries(D.variants);
const suma = (items) => items.reduce((s, x) => s + x.m, 0);

test.each(variantes)('plan "%s": va del 12 al 20 de febrero', (_, v) => {
  const fechas = Array.from({ length: 9 }, (_, i) => `2027-02-${12 + i}`);
  expect(v.days.map((d) => d.fecha)).toEqual(fechas);
});

test.each(variantes)('plan "%s": cada actividad tiene lugar conocido y horario válido', (_, v) => {
  for (const a of v.days.flatMap((d) => d.acts)) {
    expect(PLACES, a.tit).toHaveProperty([a.pid]);
    expect(a.ini, a.tit).toMatch(/^\d\d:\d\d$/);
    expect(a.fin, a.tit).toMatch(/^\d\d:\d\d$/);
  }
});

test.each(variantes)('plan "%s": los totales cierran y entran en el presupuesto', (_, v) => {
  const items = [...v.days.flatMap((d) => d.acts).flatMap((a) => a.items), ...D.extras];
  for (const cat of D.cats) expect(v.totals[cat], cat).toBeCloseTo(suma(items.filter((x) => x.cat === cat)), 2);
  expect(suma(items)).toBeLessThanOrEqual(D.budget);
});

test('todos los íconos usados en los datos existen', () => {
  const usados = new Set();
  JSON.stringify([D, PLACES, PLANB, RECETAS, ZONES], (k, v) => (k === 'ico' && usados.add(v), v));
  const respaldo = ic('no-existe'); // ic() devuelve la estrella si no conoce el nombre
  expect([...usados].filter((n) => n !== 'estrella' && ic(n) === respaldo)).toEqual([]);
});

test('cada lugar tiene sus slides y sus fotos', () => {
  const ids = D.playas.map((p) => p.id).sort();
  expect(Object.keys(SLIDES).sort()).toEqual(ids);
  expect(Object.keys(FOTOS).sort()).toEqual(ids);
});

test('los archivos que la app guarda para usar sin señal existen', async () => {
  const lista = (await leer('sw.js')).match(/const CORE = \[([\s\S]*?)\];/)[1];
  const locales = [...lista.matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((f) => !f.startsWith('http') && f !== './');
  expect(locales.length).toBeGreaterThan(5);
  expect(locales.filter((f) => !existsSync(`${raiz}/${f}`))).toEqual([]);
});
