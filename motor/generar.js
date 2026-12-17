'use strict';
// Genera la presentación PPTX y su gemela HTML a partir de las fichas casos/*/caso.json.
// Uso:  cd motor  &&  npm install  &&  node generar.js
//       node generar.js --validar [carpeta,…]  → solo comprueba las fichas, sin generar nada
//       node generar.js --solo carpeta[,…]     → vista previa solo con esas carpetas, en vista_previa/
// El catálogo completo se escribe en la carpeta raíz (junto a /casos), con el nombre de config.json.

const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');
const sharp = require('sharp');
const { applyTheme } = require('./lib/apply_theme.js');

const RAIZ = path.resolve(__dirname, '..');
const DIR_CASOS = path.join(RAIZ, 'casos');
const CONFIG = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));

// ───────────────────────── Estilo: el único sitio donde se tocan colores y fuentes ─────────────────────────
const THEME = {
	name: 'Grupo IA EPI',
	headFontFace: 'Arial',
	bodyFontFace: 'Calibri',
	colors: {
		dk1: '1B1A33', // azul noche: títulos, fondo de portada y de la tarjeta de imágenes
		lt1: 'FFFFFF',
		dk2: '4A4862', // texto de las tarjetas
		lt2: 'F1EFFA', // lavanda: fondo de las tarjetas de texto
		accent1: '6C5CE7', // morado: contexto, subtítulos, etiqueta de categoría
		accent2: 'FF6B35', // naranja: problema / reto
		accent3: '12A06B', // verde: resultado
		accent4: 'C9C3F5', // lila claro: texto sobre fondo oscuro
		accent5: '6B6884', // gris: metadatos y pie
		accent6: 'E8E7F0', // fondo de la página HTML
		hlink: '6C5CE7',
		folHlink: '5446C9',
	},
};

// Las cuatro tarjetas de cada caso, siempre en este orden.
const TARJETAS = [
	{ clave: 'problema', etiqueta: 'PROBLEMA / RETO', icono: 'target', color: 'accent2', max: 2, guia: 'Qué había que resolver (máx. 2 viñetas)' },
	{ clave: 'contexto', etiqueta: 'CONTEXTO', icono: 'compass', color: 'accent1', max: 2, guia: 'Dónde y para quién (máx. 2 viñetas)' },
	{ clave: 'resultado', etiqueta: 'RESULTADO OBTENIDO', icono: 'trophy', color: 'accent3', max: 3, guia: 'Qué se consiguió (máx. 3 viñetas)' },
];
const MEDIO = { etiqueta: 'IMÁGENES DEL RESULTADO', icono: 'monitor-play', color: 'accent1' };
const COLORES_FUNC = ['accent1', 'accent2', 'accent3'];

// Límites de texto: con ellos todo cabe en la diapositiva sin desbordarse.
const LIMITES = { titulo: 32, subtitulo: 85, vineta: 85, pie: 110, categoria: 14, linea_meta: 50, func_nombre: 30, func_descripcion: 90, funcionalidades: 12 };
// Comprueba la longitud de un texto y, si se pasa, dice cuántos caracteres sobran.
const largo = (texto, max, que, error, consejo = '') => {
	if (texto && texto.length > max) error(`${que} tiene ${texto.length} caracteres (máx. ${max}: sobran ${texto.length - max}).${consejo}`);
};
const FUNC_POR_DIAPOSITIVA = 6;
const FORMATOS_MEDIO = ['.gif', '.png', '.jpg', '.jpeg'];
// Tamaño recomendado de cada medio (MB): por encima, el HTML pesa demasiado para abrirlo en el móvil.
const MAX_MB = { '.gif': 3, '.png': 1.5, '.jpg': 1.5, '.jpeg': 1.5 };
const CAMPOS = ['titulo', 'subtitulo', 'autores', 'bloque', 'categoria', 'herramientas_ia', 'fecha', 'enlace', 'problema', 'contexto', 'resultado', 'medio', 'funcionalidades'];
const CAMPOS_MEDIO = ['archivo', 'pie', 'portada', 'videos'];
// Vídeos opcionales del panel de imágenes: en la web, una pestaña por vídeo; en el PowerPoint, uno junto a otro.
const CAMPOS_VIDEO = ['archivo', 'titulo', 'pie', 'portada'];
const FORMATOS_VIDEO = ['.mp4'];
const MAX_VIDEOS = 2;
const MAX_MB_VIDEO = 3;
const MAX_TITULO_VIDEO = 14;
const CAMPOS_FUNC = ['nombre', 'descripcion', 'icono', 'imagen'];
// Bloques del catálogo (config.json), en el orden en que salen. Cada caso va en uno; el color se reparte por turnos.
const BLOQUES = CONFIG.bloques.map((b, i) => ({ ...b, color: ['accent1', 'accent2', 'accent3'][i % 3] }));
const bloqueDe = (c) => BLOQUES.find((b) => b.nombre === c.bloque);
// Avisos: no impiden generar, pero conviene corregirlos.
const AVISOS = [];

// ───────────────────────── Geometría (pulgadas, diapositiva 16:9 de 13,333 × 7,5) ─────────────────────────
const G = {
	W: 13.333,
	H: 7.5,
	titulo: { x: 0.6, y: 0.4, w: 8.6, h: 0.58 },
	subtitulo: { x: 0.6, y: 0.98, w: 8.6, h: 0.38 },
	chip: { y: 0.45, h: 0.3, derecha: 12.733 },
	meta: { x: 9.4, y: 0.84, w: 3.333, h: 0.6 },
	cuerpo: { x: 0.6, y: 1.5, w: 12.133, h: 5.48 },
	tarjetas: [
		{ x: 0.6, y: 1.5, w: 5.55, h: 1.53 },
		{ x: 0.6, y: 3.23, w: 5.55, h: 1.53 },
		{ x: 0.6, y: 4.96, w: 5.55, h: 2.02 },
	],
	medio: { x: 6.45, y: 1.5, w: 6.283, h: 5.48 },
	pie: { x: 0.6, y: 7.1, w: 9, h: 0.25 },
	num: { x: 11.733, y: 7.1, w: 1.0, h: 0.25 },
	bloque: { x: 0.6, y: 0.13, w: 6, h: 0.24 }, // bloque del caso, encima del título
};
// Posiciones dentro de cada tarjeta del caso (relativas a su esquina superior izquierda).
const T = { circulo: { x: 0.22, y: 0.18, d: 0.5 }, etiqueta: { x: 0.9, y: 0.2, h: 0.28 }, texto: { x: 0.9, y: 0.5, margenDer: 0.2, margenInf: 0.08 } };
// Tarjeta de funcionalidad: sin imagen (icono grande) o con imagen (captura arriba).
const F = {
	icono: { circulo: { x: 0.22, y: 0.22, d: 0.5 }, nombre: { x: 0.22, y: 0.88, h: 0.36, fs: 14 }, desc: { x: 0.22, y: 1.28, fs: 14 } },
	imagen: { img: { x: 0.15, y: 0.15, h: 1.25 }, circulo: { x: 0.18, y: 1.52, d: 0.32 }, nombre: { x: 0.6, y: 1.5, h: 0.36, fs: 13 }, desc: { x: 0.18, y: 1.9, fs: 12 } },
};
const marcoMedio = (m) => {
	const w = m.w - 0.5;
	const h = w / 1.6;
	return { x: m.x + 0.25, y: m.y + 0.85, w, h, pie: { x: m.x + 0.25, y: m.y + 0.85 + h + 0.14, w, h: 0.6 } };
};
function celdas(area, cols, filas, gx, gy) {
	const w = (area.w - gx * (cols - 1)) / cols;
	const h = (area.h - gy * (filas - 1)) / filas;
	return Array.from({ length: cols * filas }, (_, i) => ({ x: area.x + (i % cols) * (w + gx), y: area.y + Math.floor(i / cols) * (h + gy), w, h }));
}
const celdasFunc = () => celdas(G.cuerpo, 3, 2, 0.3, 0.3);

// Índice agrupado por bloques: cada bloque es una cabecera y sus casos debajo, en 3 columnas que se leen de arriba abajo.
// Un bloque que no cabe en lo que queda de columna empieza en la siguiente; si no cabe en una columna entera, se parte
// y sigue con su cabecera repetida. Cuando se llenan las 3 columnas, el índice continúa en otra diapositiva.
const IDX = { cols: 3, hueco: 0.3, cabecera: 0.34, trasCabecera: 0.06, entrada: 0.5, entreEntradas: 0.07, entreBloques: 0.22 };
function paginasIndice(casos) {
	const a = G.cuerpo;
	const fin = a.y + a.h + 1e-6;
	const w = (a.w - IDX.hueco * (IDX.cols - 1)) / IDX.cols;
	const alto = (n) => IDX.cabecera + IDX.trasCabecera + n * IDX.entrada + (n - 1) * IDX.entreEntradas;
	const paginas = [[]];
	let col = 0;
	let y = a.y;
	const saltar = () => {
		y = a.y;
		if (++col === IDX.cols) {
			col = 0;
			paginas.push([]);
		}
	};
	const poner = (item, h) => {
		paginas[paginas.length - 1].push({ ...item, x: a.x + col * (w + IDX.hueco), y, w, h });
		y += h;
	};
	const cabecera = (bloque, n, sigue) => {
		poner({ tipo: 'bloque', bloque, n, sigue }, IDX.cabecera);
		y += IDX.trasCabecera;
	};
	for (const bloque of BLOQUES) {
		const suyos = casos.filter((c) => c.bloque === bloque.nombre);
		if (!suyos.length) continue;
		if (y > a.y) {
			const entero = y + IDX.entreBloques + alto(suyos.length) <= fin; // cabe entero en lo que queda
			const cabeEnVacia = alto(suyos.length) <= a.h; // cabe entero en una columna vacía
			const minimo = y + IDX.entreBloques + alto(1) <= fin; // caben al menos la cabecera y un caso
			if (entero || (!cabeEnVacia && minimo)) y += IDX.entreBloques;
			else saltar();
		}
		cabecera(bloque, suyos.length, false);
		suyos.forEach((caso, i) => {
			if (i > 0 && y + IDX.entreEntradas + IDX.entrada > fin) {
				saltar();
				cabecera(bloque, suyos.length, true);
			} else if (i > 0) y += IDX.entreEntradas;
			poner({ tipo: 'caso', caso }, IDX.entrada);
		});
	}
	return paginas;
}

// ───────────────────────── Utilidades ─────────────────────────
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fecha = (f) => {
	const m = /^(\d{4})-(\d{2})/.exec(f || '');
	return m ? `${MESES[Number(m[2]) - 1]} ${m[1]}` : f || '';
};
// Texto visible del enlace: sin protocolo ni «www.»; si no cabe en la línea de fecha, solo el dominio + «/…».
// El hipervínculo siempre apunta a la URL completa.
const MAX_ENLACE = 34;
const dominio = (url) => {
	const t = url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
	return t.length <= MAX_ENLACE ? t : t.split('/')[0] + '/…';
};
// «enlace» es una URL o una lista de URL y de { "texto", "url" }. Con una sola URL se ve su dirección;
// con varias, cada una con su texto (o el último tramo de la dirección).
const enlaces = (c) => {
	if (!c.enlace) return [];
	const lista = Array.isArray(c.enlace) ? c.enlace : [c.enlace];
	return lista.map((x) => {
		if (typeof x === 'object' && x) return { url: x.url, texto: x.texto || dominio(x.url || '') };
		const ultimo = String(x).replace(/\/$/, '').split('/').pop();
		return { url: x, texto: lista.length === 1 ? dominio(x) : ultimo };
	});
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pct = (v, total) => `${((v / total) * 100).toFixed(3)}%`;
const caja = (g, base = { x: 0, y: 0, w: G.W, h: G.H }) =>
	`left:${pct(g.x - base.x, base.w)};top:${pct(g.y - base.y, base.h)};width:${pct(g.w, base.w)};height:${pct(g.h, base.h)}`;
const trozos = (arr, n) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));

function svgIcono(nombre) {
	const f = path.join(__dirname, 'node_modules', 'lucide-static', 'icons', `${nombre}.svg`);
	return fs
		.readFileSync(f, 'utf8')
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/\sclass="[^"]*"/, '')
		.replace(/\swidth="24"/, '')
		.replace(/\sheight="24"/, '')
		.replace(/\s+/g, ' ')
		.trim();
}
const cacheIconos = {};
async function pngIcono(nombre, hex = THEME.colors.lt1) {
	const k = `${nombre}-${hex}`;
	if (!cacheIconos[k]) {
		const svg = svgIcono(nombre).replace(/currentColor/g, `#${hex}`).replace('<svg ', '<svg width="256" height="256" ');
		cacheIconos[k] = `image/png;base64,${(await sharp(Buffer.from(svg)).png().toBuffer()).toString('base64')}`;
	}
	return cacheIconos[k];
}
async function dimensiones(archivo) {
	const m = await sharp(archivo).metadata();
	return { w: m.width, h: m.pageHeight || m.height };
}
function encajar(dim, box) {
	const r = Math.min(box.w / dim.w, box.h / dim.h);
	const w = dim.w * r;
	const h = dim.h * r;
	return { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h };
}
// Recorte estático (primer fotograma si es GIF) a una proporción dada, alineado arriba.
async function recorte(archivo, proporcion, ancho = 720) {
	const buf = await sharp(archivo, { pages: 1 })
		.resize({ width: ancho, height: Math.round(ancho / proporcion), fit: 'cover', position: 'top' })
		.jpeg({ quality: 80 })
		.toBuffer();
	return `image/jpeg;base64,${buf.toString('base64')}`;
}
const mime = (f) => ({ '.gif': 'image/gif', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.mp4': 'video/mp4' })[path.extname(f).toLowerCase()];

// ───────────────────────── Carga y validación de las fichas ─────────────────────────
// solo: lista opcional de carpetas concretas (admite carpetas que empiezan por "_", que normalmente se ignoran).
function cargarCasos(solo) {
	const errores = [];
	const todas = fs.readdirSync(DIR_CASOS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
	const carpetas = (solo && solo.length ? todas.filter((n) => solo.includes(n)) : todas.filter((n) => !/^[_.]/.test(n))).sort();
	for (const n of solo || []) if (!todas.includes(n)) errores.push(`no existe la carpeta casos/${n}`);
	const casos = [];
	for (const carpeta of carpetas) {
		const ficha = path.join(DIR_CASOS, carpeta, 'caso.json');
		if (!fs.existsSync(ficha)) {
			errores.push(`${carpeta}: falta caso.json`);
			continue;
		}
		let c;
		try {
			c = JSON.parse(fs.readFileSync(ficha, 'utf8').replace(/^﻿/, '')); // admite UTF-8 con BOM (PowerShell 5)
		} catch (e) {
			errores.push(`${carpeta}/caso.json no es JSON válido: ${e.message}`);
			continue;
		}
		const e = (msg) => errores.push(`${carpeta}: ${msg}`);
		const aviso = (msg) => AVISOS.push(`${carpeta}: ${msg}`);
		const desconocidos = (obj, validos, donde) => {
			for (const k of Object.keys(obj || {})) if (!validos.includes(k)) aviso(`campo desconocido "${k}"${donde} (se ignora; ¿está mal escrito?)`);
		};
		desconocidos(c, CAMPOS, '');
		for (const campo of ['titulo', 'subtitulo', 'categoria', 'fecha']) if (!c[campo]) e(`falta "${campo}"`);
		const bloques = BLOQUES.map((b) => `"${b.nombre}"`).join(', ');
		if (!c.bloque) e(`falta "bloque": uno de ${bloques}`);
		else if (!bloqueDe(c)) e(`"bloque" es "${c.bloque}" y debe ser uno de ${bloques}, escrito igual (con tildes y mayúscula inicial)`);
		if (c.enlace) {
			const lista = Array.isArray(c.enlace) ? c.enlace : [c.enlace];
			const malos = lista.filter((x) => !/^https?:\/\/\S+$/.test(typeof x === 'object' && x ? x.url || '' : x));
			if (!lista.length || malos.length) e('"enlace" debe ser una URL completa (https://…), una lista de ellas o de { "texto", "url" }, o quedar vacío');
			else largo(fecha(c.fecha) + ' · ' + enlaces(c).map((k) => k.texto).join(' · '), LIMITES.linea_meta, 'la línea de la fecha y los enlaces', e, ' Pon textos más cortos a los enlaces.');
		}
		if (!Array.isArray(c.autores) || !c.autores.length) e('"autores" debe ser una lista con al menos un nombre');
		else largo(c.autores.join(', '), LIMITES.linea_meta, `"autores" (en total, separados por comas)`, e, ' Abrevia los nombres, p. ej. «A. García López».');
		if (!Array.isArray(c.herramientas_ia) || !c.herramientas_ia.length) e('"herramientas_ia" debe ser una lista con al menos una herramienta');
		else largo(`IA: ${c.herramientas_ia.join(' · ')}`, LIMITES.linea_meta, `la línea «IA: ${c.herramientas_ia.join(' · ')}»`, e, ' Deja solo las herramientas principales.');
		if (c.fecha && !/^\d{4}-(0[1-9]|1[0-2])$/.test(c.fecha)) e('"fecha" debe tener el formato AAAA-MM, con un mes entre 01 y 12');
		largo(c.titulo, LIMITES.titulo, 'el título', e);
		largo(c.subtitulo, LIMITES.subtitulo, 'el subtítulo', e);
		if (/\.\s*$/.test(c.subtitulo || '')) aviso('el subtítulo no lleva punto final');
		largo(c.categoria, LIMITES.categoria, 'la categoría', e);
		for (const t of TARJETAS) {
			const v = c[t.clave];
			if (!Array.isArray(v) || !v.length) {
				e(`"${t.clave}" debe ser una lista de 1 a ${t.max} frases`);
				continue;
			}
			if (v.length > t.max) e(`"${t.clave}" tiene ${v.length} viñetas (máx. ${t.max})`);
			v.forEach((b, i) => largo(b, LIMITES.vineta, `"${t.clave}" viñeta ${i + 1}`, e));
		}
		if (!c.medio || !c.medio.archivo) e('falta "medio.archivo" (imagen o GIF del resultado)');
		else {
			desconocidos(c.medio, CAMPOS_MEDIO, ' en "medio"');
			c._medio = path.join(DIR_CASOS, carpeta, c.medio.archivo);
			if (!fs.existsSync(c._medio)) e(`no existe el archivo ${c.medio.archivo}`);
			else if (!FORMATOS_MEDIO.includes(path.extname(c._medio).toLowerCase())) e(`formato no admitido en ${c.medio.archivo} (usa ${FORMATOS_MEDIO.join(', ')})`);
			if (!c.medio.pie) e('falta "medio.pie" (pie de la imagen)');
			else largo(c.medio.pie, LIMITES.pie, '"medio.pie"', e);
			if (c.medio.portada) {
				c._portada = path.join(DIR_CASOS, carpeta, c.medio.portada);
				if (!fs.existsSync(c._portada)) e(`no existe el archivo ${c.medio.portada}`);
				else if (!FORMATOS_MEDIO.includes(path.extname(c._portada).toLowerCase())) e(`formato no admitido en ${c.medio.portada} (usa ${FORMATOS_MEDIO.join(', ')})`);
			}
			if (c.medio.videos !== undefined) {
				if (!Array.isArray(c.medio.videos) || !c.medio.videos.length || c.medio.videos.length > MAX_VIDEOS) e(`"medio.videos" debe ser una lista de 1 a ${MAX_VIDEOS} vídeos (o no aparecer)`);
				else
					c.medio.videos.forEach((v, i) => {
						const q = `"medio.videos" ${i + 1}`;
						desconocidos(v, CAMPOS_VIDEO, ` en ${q}`);
						for (const k of ['archivo', 'titulo', 'pie', 'portada']) if (!v[k]) e(`${q}: falta "${k}"`);
						if (v.titulo) largo(v.titulo, MAX_TITULO_VIDEO, `${q}: "titulo"`, e);
						if (v.pie) largo(v.pie, LIMITES.pie, `${q}: "pie"`, e);
						if (v.archivo) {
							v._archivo = path.join(DIR_CASOS, carpeta, v.archivo);
							if (!fs.existsSync(v._archivo)) e(`no existe el archivo ${v.archivo}`);
							else if (!FORMATOS_VIDEO.includes(path.extname(v._archivo).toLowerCase())) e(`formato no admitido en ${v.archivo} (usa ${FORMATOS_VIDEO.join(', ')})`);
							else if (fs.statSync(v._archivo).size > MAX_MB_VIDEO * 1e6) e(`${v.archivo} pesa más de ${MAX_MB_VIDEO} MB: redúcelo (por ejemplo, a 960 px de ancho)`);
						}
						if (v.portada) {
							v._portada = path.join(DIR_CASOS, carpeta, v.portada);
							if (!fs.existsSync(v._portada)) e(`no existe el archivo ${v.portada}`);
							else if (!FORMATOS_MEDIO.includes(path.extname(v._portada).toLowerCase())) e(`formato no admitido en ${v.portada} (usa ${FORMATOS_MEDIO.join(', ')})`);
						}
					});
			}
		}
		if (c.funcionalidades !== undefined) {
			if (!Array.isArray(c.funcionalidades) || !c.funcionalidades.length) e('"funcionalidades" debe ser una lista (o no aparecer)');
			else {
				if (c.funcionalidades.length > LIMITES.funcionalidades) e(`"funcionalidades" tiene ${c.funcionalidades.length} elementos (máx. ${LIMITES.funcionalidades})`);
				else if (c.funcionalidades.length % 3) aviso(`${c.funcionalidades.length} funcionalidades dejan una fila de tarjetas incompleta; quedan mejor 3, 6, 9 o 12`);
				c.funcionalidades.forEach((f, i) => {
					const q = `funcionalidad ${i + 1}`;
					desconocidos(f, CAMPOS_FUNC, ` en la ${q}`);
					if (!f.nombre) e(`${q}: falta "nombre"`);
					else largo(f.nombre, LIMITES.func_nombre, `${q}: el nombre`, e);
					if (!f.descripcion) e(`${q}: falta "descripcion"`);
					else largo(f.descripcion, LIMITES.func_descripcion, `${q}: la descripción`, e);
					if (!f.icono || !fs.existsSync(path.join(__dirname, 'node_modules', 'lucide-static', 'icons', `${f.icono}.svg`)))
						e(`${q}: icono "${f.icono}" no existe (nombres en https://lucide.dev/icons, p. ej. "calendar", "receipt", "car")`);
					if (f.imagen) {
						f._imagen = path.join(DIR_CASOS, carpeta, f.imagen);
						if (!fs.existsSync(f._imagen)) e(`${q}: no existe el archivo ${f.imagen}`);
						else if (!FORMATOS_MEDIO.includes(path.extname(f._imagen).toLowerCase())) e(`${q}: formato no admitido en ${f.imagen}`);
					}
				});
			}
		}
		c._carpeta = carpeta;
		casos.push(c);
	}
	if (errores.length) {
		console.error(`\nNo se ha generado nada. Corrige estas fichas:\n  - ${errores.join('\n  - ')}\n`);
		mostrarAvisos();
		process.exit(1);
	}
	// Orden: por bloques y, dentro de cada uno, por carpeta. La numeración sigue ese orden.
	casos.sort((p, q) => BLOQUES.indexOf(bloqueDe(p)) - BLOQUES.indexOf(bloqueDe(q)));
	casos.forEach((c, i) => (c._n = String(i + 1).padStart(2, '0')));
	return casos;
}

// Avisos sobre los medios: peso, proporción y resolución.
async function revisarMedios(casos) {
	for (const c of casos) {
		const aviso = (msg) => AVISOS.push(`${c._carpeta}: ${msg}`);
		const archivos = [[c._medio, c.medio.archivo, true], [c._portada, c.medio.portada, true], ...(c.funcionalidades || []).map((f) => [f._imagen, f.imagen, false])];
		for (const [abs, rel, marco] of archivos) {
			if (!abs) continue;
			const mb = fs.statSync(abs).size / 1048576;
			const max = MAX_MB[path.extname(abs).toLowerCase()];
			if (mb > max) aviso(`${rel} ocupa ${mb.toFixed(1)} MB (recomendado: ${String(max).replace('.', ',')} MB como máximo)`);
			if (!marco) continue;
			const d = await dimensiones(abs);
			if (Math.abs(d.w / d.h - 1.6) > 0.08) aviso(`${rel} mide ${d.w}×${d.h}; el marco es 16:10 (p. ej. 960×600) y quedarán bandas a los lados`);
			if (d.w < 800) aviso(`${rel} tiene ${d.w} px de ancho y se verá pixelada; usa al menos 960 px`);
		}
	}
}
const mostrarAvisos = () => AVISOS.length && console.warn(`\nAvisos (no impiden generar, pero conviene corregirlos):\n  - ${AVISOS.join('\n  - ')}\n`);

// Tres líneas como máximo: autores / herramientas de IA / fecha (+ enlace en la misma línea).
const lineasMeta = (c) => [c.autores.join(', '), `IA: ${c.herramientas_ia.join(' · ')}`, fecha(c.fecha) + (enlaces(c).length ? ' · ' : '')];
const textoChip = (c) => `${c.categoria} · Caso ${c._n}`;
const nCasos = (n) => `${n} ${n === 1 ? 'caso' : 'casos'}`;
const recuento = (casos) => nCasos(casos.length);
const subtituloIndice = (casos) => {
	const n = new Set(casos.map((c) => c.bloque)).size;
	return `${recuento(casos)} en ${n} ${n === 1 ? 'bloque' : 'bloques'} · pulsa en uno para ir a su diapositiva`;
};

// Orden de las diapositivas: portada, índice, y por cada caso su diapositiva y las de funcionalidades.
function planificar(casos) {
	const plan = [{ tipo: 'portada' }];
	if (casos.length >= 3) paginasIndice(casos).forEach((items, i, a) => plan.push({ tipo: 'indice', items, pagina: i + 1, paginas: a.length }));
	for (const caso of casos) {
		plan.push({ tipo: 'caso', caso });
		if (caso.funcionalidades) {
			// Filas completas de 3 si el total lo permite (9 → 6 + 3); si no, reparto equilibrado (7 → 4 + 3).
			const n = caso.funcionalidades.length;
			const paginas = Math.ceil(n / FUNC_POR_DIAPOSITIVA);
			const porPagina = n % 3 === 0 ? Math.min(FUNC_POR_DIAPOSITIVA, Math.ceil(n / paginas / 3) * 3) : Math.ceil(n / paginas);
			trozos(caso.funcionalidades, porPagina).forEach((items, i, a) => plan.push({ tipo: 'func', caso, items, pagina: i + 1, paginas: a.length, desde: i * porPagina }));
		}
	}
	plan.forEach((d, i) => {
		d.num = i + 1;
		if (d.tipo === 'caso') d.caso._diapositiva = d.num;
	});
	return plan;
}
const subtituloFunc = (d) => `Funcionalidades${d.paginas > 1 ? ` (${d.pagina}/${d.paginas})` : ''} · ${d.caso.funcionalidades.length} en total`;

// Imágenes que se preparan una vez y comparten PPTX y HTML.
async function prepararImagenes(casos) {
	const miniaturas = [];
	for (const c of casos) miniaturas.push(await recorte(c._portada || c._medio, 1.6));
	for (const c of casos)
		for (const f of c.funcionalidades || []) if (f._imagen) f._recorte = await recorte(f._imagen, (celdasFunc()[0].w - 2 * F.imagen.img.x) / F.imagen.img.h, 640);
	return miniaturas;
}

// ───────────────────────── PPTX ─────────────────────────
async function generarPPTX(casos, plan, miniaturas, salida) {
	const pres = new pptxgen();
	pres.layout = 'LAYOUT_WIDE';
	pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
	pres.title = `${CONFIG.titulo} · ${CONFIG.grupo}`;
	pres.author = CONFIG.grupo;
	pres.company = CONFIG.grupo.replace(/&/g, '&amp;');
	const C = pres.SchemeColor;
	const iconos = {};
	for (const n of [...TARJETAS.map((t) => t.icono), MEDIO.icono, 'sparkles']) iconos[n] = await pngIcono(n);

	// Cabecera común a los layouts de contenido: título, subtítulo, metadatos, pie y número.
	const cabecera = (guiaTitulo, guiaSub) => [
		{ placeholder: { options: { name: 'title', type: 'title', ...G.titulo, fontSize: 30, bold: true, color: C.text1, margin: 0, align: 'left', valign: 'top' }, text: guiaTitulo } },
		{ placeholder: { options: { name: 'subtitulo', type: 'body', ...G.subtitulo, fontSize: 15, color: C.accent1, margin: 0, valign: 'top' }, text: guiaSub } },
		{ placeholder: { options: { name: 'meta', type: 'body', ...G.meta, fontSize: 10.5, color: C.accent5, margin: 0, align: 'right', valign: 'top' }, text: 'Autores · Herramientas de IA · Fecha' } },
		{ text: { text: CONFIG.pie, options: { ...G.pie, fontSize: 9, color: C.accent5, margin: 0, valign: 'middle' } } },
	];
	const numero = { ...G.num, fontSize: 9, color: C.accent5, align: 'right', margin: 0 };

	pres.defineSlideMaster({ title: 'PORTADA', background: { color: C.text1 }, objects: [] });
	pres.defineSlideMaster({ title: 'INDICE', background: { color: C.background1 }, objects: cabecera('Índice de casos', 'Casos incluidos'), slideNumber: numero });
	pres.defineSlideMaster({ title: 'FUNCIONALIDADES', background: { color: C.background1 }, objects: cabecera('Nombre del caso', 'Funcionalidades'), slideNumber: numero });

	// Layout de caso: tarjetas, iconos, etiquetas y pie fijos; los textos son marcadores con nombre.
	const objetos = [];
	const circulo = (x, y, color, icono, nombre) => {
		objetos.push({ text: { text: '', options: { shape: pres.ShapeType.ellipse, x, y, w: T.circulo.d, h: T.circulo.d, fill: { color: C[color] }, line: { type: 'none' }, objectName: `circulo_${nombre}` } } });
		const d = T.circulo.d * 0.52;
		const o = (T.circulo.d - d) / 2;
		objetos.push({ image: { x: x + o, y: y + o, w: d, h: d, data: iconos[icono], altText: '' } });
	};
	TARJETAS.forEach((t, i) => {
		const g = G.tarjetas[i];
		objetos.push({ text: { text: '', options: { shape: pres.ShapeType.roundRect, rectRadius: 0.12, x: g.x, y: g.y, w: g.w, h: g.h, fill: { color: C.background2 }, line: { type: 'none' }, objectName: `tarjeta_${t.clave}` } } });
		circulo(g.x + T.circulo.x, g.y + T.circulo.y, t.color, t.icono, t.clave);
		objetos.push({ text: { text: t.etiqueta, options: { x: g.x + T.etiqueta.x, y: g.y + T.etiqueta.y, w: g.w - T.etiqueta.x - T.texto.margenDer, h: T.etiqueta.h, fontSize: 12, bold: true, charSpacing: 1, color: C.text1, margin: 0, valign: 'middle' } } });
		objetos.push({
			placeholder: {
				options: { name: t.clave, type: 'body', x: g.x + T.texto.x, y: g.y + T.texto.y, w: g.w - T.texto.x - T.texto.margenDer, h: g.h - T.texto.y - T.texto.margenInf, fontSize: 14, color: C.text2, margin: 0, valign: 'top', lineSpacingMultiple: 0.92 },
				text: t.guia,
			},
		});
	});
	const m = G.medio;
	const mm = marcoMedio(m);
	objetos.push({ text: { text: '', options: { shape: pres.ShapeType.roundRect, rectRadius: 0.12, x: m.x, y: m.y, w: m.w, h: m.h, fill: { color: C.text1 }, line: { type: 'none' }, objectName: 'tarjeta_imagenes' } } });
	circulo(m.x + T.circulo.x, m.y + T.circulo.y, MEDIO.color, MEDIO.icono, 'imagenes');
	objetos.push({ text: { text: MEDIO.etiqueta, options: { x: m.x + T.etiqueta.x, y: m.y + T.etiqueta.y, w: m.w - T.etiqueta.x - 0.25, h: T.etiqueta.h, fontSize: 12, bold: true, charSpacing: 1, color: C.background1, margin: 0, valign: 'middle' } } });
	objetos.push({ placeholder: { options: { name: 'pie', type: 'body', ...mm.pie, fontSize: 12, italic: true, color: C.accent4, margin: 0, valign: 'top' }, text: 'Pie de la imagen: qué se ve en ella' } });
	objetos.push(...cabecera('Nombre del caso', 'Qué es, en una frase'));
	pres.defineSlideMaster({ title: 'CASO', background: { color: C.background1 }, objects: objetos, slideNumber: numero });

	const rellenarCabecera = (s, c, subtitulo) => {
		s.addText(c.titulo, { placeholder: 'title' });
		s.addText(subtitulo, { placeholder: 'subtitulo' });
		const meta = lineasMeta(c).map((t, i, a) => ({ text: t, options: { breakLine: i < a.length - 1 } }));
		enlaces(c).forEach((k, i) => {
			if (i) meta.push({ text: ' · ' });
			meta.push({ text: k.texto, options: { hyperlink: { url: k.url } } });
		});
		s.addText(meta, { placeholder: 'meta' });
		s.addText(c.bloque.toUpperCase(), { ...G.bloque, fontSize: 10, bold: true, charSpacing: 2, color: C.accent1, margin: 0, valign: 'middle', isTextBox: true, objectName: 'bloque' });
		const chip = textoChip(c).toUpperCase();
		const wChip = 0.36 + chip.length * 0.083;
		s.addText(chip, { shape: pres.ShapeType.roundRect, rectRadius: 0.15, x: G.chip.derecha - wChip, y: G.chip.y, w: wChip, h: G.chip.h, fill: { color: C.accent1 }, line: { type: 'none' }, color: C.background1, fontSize: 9.5, bold: true, charSpacing: 1, align: 'center', valign: 'middle', margin: 0, objectName: 'categoria' });
	};

	let seccion = null;
	for (const d of plan) {
		if (d.tipo === 'portada') {
			pres.addSection({ title: 'Portada' });
			const p = pres.addSlide({ masterName: 'PORTADA', sectionTitle: 'Portada' });
			p.addShape(pres.ShapeType.ellipse, { x: 0.8, y: 0.85, w: 0.8, h: 0.8, fill: { color: C.accent2 }, line: { type: 'none' }, objectName: 'circulo_portada' });
			p.addImage({ data: iconos.sparkles, x: 0.99, y: 1.04, w: 0.42, h: 0.42, altText: '' });
			p.addText(CONFIG.grupo.toUpperCase(), { x: 0.8, y: 2.0, w: 7.2, h: 0.35, fontSize: 14, bold: true, charSpacing: 2, color: C.accent2, margin: 0, isTextBox: true, objectName: 'grupo' });
			p.addText(CONFIG.titulo, { x: 0.8, y: 2.4, w: 7.2, h: 0.85, fontSize: 44, bold: true, fontFace: THEME.headFontFace, color: C.background1, margin: 0, valign: 'top', isTextBox: true, objectName: 'titulo' });
			p.addText(CONFIG.descripcion, { x: 0.8, y: 3.45, w: 6.6, h: 1.2, fontSize: 18, color: C.accent4, margin: 0, valign: 'top', isTextBox: true, objectName: 'descripcion' });
			p.addText(`${recuento(casos)} · ${CONFIG.institucion}`, { x: 0.8, y: 6.45, w: 7.2, h: 0.35, fontSize: 12, color: C.accent4, margin: 0, isTextBox: true, objectName: 'recuento' });
			mosaico(miniaturas).forEach((r, i) => p.addImage({ data: miniaturas[i], ...r, altText: casos[i].titulo, objectName: `miniatura_${casos[i]._n}`, hyperlink: { slide: casos[i]._diapositiva } }));
		} else if (d.tipo === 'indice') {
			if (d.pagina === 1) pres.addSection({ title: 'Índice' });
			const s = pres.addSlide({ masterName: 'INDICE', sectionTitle: 'Índice' });
			s.addText(`Índice de casos${d.paginas > 1 ? ` (${d.pagina}/${d.paginas})` : ''}`, { placeholder: 'title' });
			s.addText(subtituloIndice(casos), { placeholder: 'subtitulo' });
			s.addText(CONFIG.grupo, { placeholder: 'meta' });
			for (const it of d.items) {
				if (it.tipo === 'bloque') {
					const k = 0.3;
					const yk = it.y + (it.h - k) / 2;
					s.addShape(pres.ShapeType.ellipse, { x: it.x, y: yk, w: k, h: k, fill: { color: C[it.bloque.color] }, line: { type: 'none' }, objectName: `bloque_${it.bloque.nombre}` });
					s.addImage({ data: await pngIcono(it.bloque.icono), x: it.x + k * 0.22, y: yk + k * 0.22, w: k * 0.56, h: k * 0.56, altText: '' });
					s.addText(
						[
							{ text: it.bloque.nombre, options: { bold: true, color: C.text1 } },
							{ text: it.sigue ? '  (continúa)' : `  ·  ${nCasos(it.n)}`, options: { color: C.accent5 } },
						],
						{ x: it.x + k + 0.12, y: it.y, w: it.w - k - 0.12, h: it.h, fontSize: 13, margin: 0, valign: 'middle', isTextBox: true },
					);
					continue;
				}
				const c = it.caso;
				s.addShape(pres.ShapeType.roundRect, { x: it.x, y: it.y, w: it.w, h: it.h, rectRadius: 0.08, fill: { color: C.background2 }, line: { type: 'none' }, objectName: `indice_${c._n}` });
				s.addText(c._n, { x: it.x + 0.14, y: it.y, w: 0.45, h: it.h, fontSize: 16, bold: true, fontFace: THEME.headFontFace, color: C.accent1, margin: 0, valign: 'middle', isTextBox: true });
				s.addText([{ text: c.titulo, options: { hyperlink: { slide: c._diapositiva }, bold: true, fontSize: 13, color: C.text1 } }], { x: it.x + 0.62, y: it.y + 0.05, w: it.w - 0.72, h: 0.24, margin: 0, valign: 'middle', isTextBox: true });
				s.addText(c.categoria.toUpperCase(), { x: it.x + 0.62, y: it.y + 0.29, w: it.w - 0.72, h: 0.16, fontSize: 9, charSpacing: 1, color: C.accent5, margin: 0, valign: 'middle', isTextBox: true });
			}
		} else if (d.tipo === 'caso') {
			const c = d.caso;
			// Una sección por bloque, con sus casos y sus diapositivas de funcionalidades.
			if (c.bloque !== seccion) pres.addSection({ title: (seccion = c.bloque) });
			const s = pres.addSlide({ masterName: 'CASO', sectionTitle: seccion });
			rellenarCabecera(s, c, c.subtitulo);
			for (const t of TARJETAS)
				s.addText(
					c[t.clave].map((b, i, a) => ({ text: b, options: { bullet: { indent: 14 }, paraSpaceAfter: 3, breakLine: i < a.length - 1 } })),
					{ placeholder: t.clave },
				);
			const videos = c.medio.videos || [];
			if (!videos.length) {
				s.addText(c.medio.pie, { placeholder: 'pie' });
				const r = encajar(await dimensiones(c._medio), mm);
				s.addImage({ path: c._medio, ...r, altText: c.medio.pie, objectName: 'imagen_resultado' });
			} else {
				// Los vídeos, uno junto a otro, con su título encima; se reproducen al pulsarlos.
				s.addText(videos.map((v) => `${v.titulo}: ${v.pie}`).join(' · '), { placeholder: 'pie' });
				const gap = 0.2;
				const w = (mm.w - gap * (videos.length - 1)) / videos.length;
				for (const [i, v] of videos.entries()) {
					const caja = { x: mm.x + i * (w + gap), y: mm.y + 0.4, w, h: mm.h - 0.4 };
					const r = encajar(await dimensiones(v._portada), caja);
					s.addText(v.titulo, { x: r.x, y: r.y - 0.36, w: r.w, h: 0.3, fontSize: 12, bold: true, color: C.background1, margin: 0, valign: 'bottom', isTextBox: true, objectName: `titulo_video_${i + 1}` });
					const portada = `image/${path.extname(v._portada).slice(1).replace('jpg', 'jpeg')};base64,${fs.readFileSync(v._portada).toString('base64')}`;
					s.addMedia({ type: 'video', path: v._archivo, cover: portada, ...r, objectName: `video_${i + 1}` });
				}
			}
			s.addNotes([`${c.titulo}: ${c.subtitulo}`, `Autores: ${c.autores.join(', ')}`, `Herramientas de IA: ${c.herramientas_ia.join(', ')}`, ...enlaces(c).map((k) => `Enlace (${k.texto}): ${k.url}`)].filter(Boolean).join('\n'));
		} else if (d.tipo === 'func') {
			const c = d.caso;
			const s = pres.addSlide({ masterName: 'FUNCIONALIDADES', sectionTitle: seccion });
			rellenarCabecera(s, c, subtituloFunc(d));
			const conImagen = d.items.some((f) => f._recorte);
			const cs = celdasFunc();
			for (const [i, f] of d.items.entries()) {
				const r = cs[i];
				const color = COLORES_FUNC[(d.desde + i) % COLORES_FUNC.length];
				const L = conImagen ? F.imagen : F.icono;
				s.addShape(pres.ShapeType.roundRect, { ...r, rectRadius: 0.12, fill: { color: C.background2 }, line: { type: 'none' }, objectName: `funcionalidad_${i + 1}` });
				if (conImagen) {
					const img = { x: r.x + L.img.x, y: r.y + L.img.y, w: r.w - 2 * L.img.x, h: L.img.h };
					if (f._recorte) s.addImage({ data: f._recorte, ...img, altText: f.nombre });
					else {
						s.addShape(pres.ShapeType.rect, { ...img, fill: { color: C[color] }, line: { type: 'none' } });
						s.addImage({ data: await pngIcono(f.icono), x: img.x + img.w / 2 - 0.3, y: img.y + img.h / 2 - 0.3, w: 0.6, h: 0.6, altText: '' });
					}
				}
				const k = L.circulo;
				s.addShape(pres.ShapeType.ellipse, { x: r.x + k.x, y: r.y + k.y, w: k.d, h: k.d, fill: { color: C[color] }, line: { type: 'none' } });
				s.addImage({ data: await pngIcono(f.icono), x: r.x + k.x + k.d * 0.24, y: r.y + k.y + k.d * 0.24, w: k.d * 0.52, h: k.d * 0.52, altText: '' });
				s.addText(f.nombre, { x: r.x + L.nombre.x, y: r.y + L.nombre.y, w: r.w - L.nombre.x - 0.2, h: L.nombre.h, fontSize: L.nombre.fs, bold: true, color: C.text1, margin: 0, valign: 'middle', isTextBox: true });
				s.addText(f.descripcion, { x: r.x + L.desc.x, y: r.y + L.desc.y, w: r.w - 2 * L.desc.x, h: r.h - L.desc.y - 0.1, fontSize: L.desc.fs, color: C.text2, margin: 0, valign: 'top', lineSpacingMultiple: 0.95, isTextBox: true });
			}
			s.addNotes(d.items.map((f) => `${f.nombre}: ${f.descripcion}`).join('\n'));
		}
	}

	await pres.writeFile({ fileName: salida });
	await applyTheme(salida, THEME);
}

// Rejilla de miniaturas a la derecha de la portada (máx. 6).
function mosaico(miniaturas) {
	const n = Math.min(miniaturas.length, 6);
	const zona = { x: 8.35, y: 0.85, w: 4.383, h: 5.95 };
	const cols = n <= 2 ? 1 : 2;
	const filas = Math.ceil(n / cols);
	const gap = 0.25;
	let w = (zona.w - gap * (cols - 1)) / cols;
	let h = w / 1.6;
	if (filas * h + gap * (filas - 1) > zona.h) {
		h = (zona.h - gap * (filas - 1)) / filas;
		w = h * 1.6;
	}
	const altoTotal = filas * h + gap * (filas - 1);
	const y0 = zona.y + (zona.h - altoTotal) / 2;
	return Array.from({ length: n }, (_, i) => ({ x: zona.x + zona.w - cols * w - gap * (cols - 1) + (i % cols) * (w + gap), y: y0 + Math.floor(i / cols) * (h + gap), w, h }));
}

// ───────────────────────── HTML gemelo ─────────────────────────
function generarHTML(casos, plan, miniaturas, salida) {
	const c = THEME.colors;
	const incrustar = CONFIG.html_incrustar_medios !== false;
	const src = (archivo) =>
		incrustar ? `data:${mime(archivo)};base64,${fs.readFileSync(archivo).toString('base64')}` : path.relative(RAIZ, archivo).split(path.sep).map(encodeURIComponent).join('/');
	const icono = (n) => svgIcono(n).replace('<svg ', '<svg aria-hidden="true" ');
	const circuloEn = (base, k, color, ic) => `<div class="circulo" style="left:${pct(k.x, base.w)};top:${pct(k.y, base.h)};width:${pct(k.d, base.w)};background:var(--${color})">${icono(ic)}</div>`;
	const enCaja = (base, g) => `left:${pct(g.x, base.w)};top:${pct(g.y, base.h)};width:${pct(g.w, base.w)};height:${pct(g.h, base.h)}`;
	// Panel de imágenes con vídeos: una pestaña por vídeo y otra para las imágenes; empieza por el primer vídeo.
	const pestanas = (videos) =>
		!videos
			? ''
			: `<div class="pestanas" role="tablist">${[...videos.map((v) => v.titulo), 'Imágenes'].map((t, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-vista="${i}">${esc(t)}</button>`).join('')}</div>\n    `;
	const vistas = (caso) => {
		const img = `<img src="${src(caso._medio)}" alt="${esc(caso.medio.pie)}" loading="lazy"`;
		if (!caso.medio.videos) return `${img}>`;
		const vids = caso.medio.videos.map((v, i) => `<video class="vista" data-pie="${esc(v.pie)}" src="${src(v._archivo)}" poster="${src(v._portada)}" muted loop playsinline preload="metadata" aria-label="${esc(v.titulo)}: ${esc(v.pie)}"${i ? ' hidden' : ''}></video>`);
		return [...vids, `${img} class="vista" data-pie="${esc(caso.medio.pie)}" hidden>`].join('');
	};
	const pieYNumero = (num) => `
  <p class="a pie" style="${caja(G.pie)}">${esc(CONFIG.pie)}</p>
  <p class="a num" style="${caja(G.num)}">${num}</p>`;
	const cabecera = (caso, subtitulo) => {
		const meta = lineasMeta(caso).map(esc);
		meta[meta.length - 1] += enlaces(caso).map((k) => `<a href="${esc(k.url)}" target="_blank" rel="noopener">${esc(k.texto)}</a>`).join(' · ');
		return `
  <p class="a bloque" style="${caja(G.bloque)}">${esc(caso.bloque)}</p>
  <h2 class="a titulo" style="${caja(G.titulo)}">${esc(caso.titulo)}</h2>
  <p class="a subtitulo" style="${caja(G.subtitulo)}">${esc(subtitulo)}</p>
  <div class="a cabecera-derecha" style="${caja({ x: G.meta.x, y: G.chip.y, w: G.meta.w, h: G.meta.y + G.meta.h - G.chip.y })}">
    <span class="chip">${esc(textoChip(caso))}</span>
    <p class="meta">${meta.join('<br>')}</p>
  </div>`;
	};

	const secciones = plan.map((d) => {
		if (d.tipo === 'portada')
			return `
<section class="slide portada" id="portada" aria-label="Portada">
  <div class="a circulo" style="${caja({ x: 0.8, y: 0.85, w: 0.8, h: 0.8 })};background:var(--accent2)">${icono('sparkles')}</div>
  <p class="a grupo" style="${caja({ x: 0.8, y: 2.0, w: 7.2, h: 0.35 })}">${esc(CONFIG.grupo)}</p>
  <h1 class="a portada-titulo" style="${caja({ x: 0.8, y: 2.4, w: 7.2, h: 0.85 })}">${esc(CONFIG.titulo)}</h1>
  <p class="a descripcion" style="${caja({ x: 0.8, y: 3.45, w: 6.6, h: 1.2 })}">${esc(CONFIG.descripcion)}</p>
  <p class="a recuento" style="${caja({ x: 0.8, y: 6.45, w: 7.2, h: 0.35 })}">${recuento(casos)} · ${esc(CONFIG.institucion)}</p>
  ${mosaico(miniaturas)
		.map((r, i) => `<a class="a miniatura" href="#caso-${casos[i]._n}" style="${caja(r)}"><img src="data:${miniaturas[i]}" alt="${esc(casos[i].titulo)}"></a>`)
		.join('\n  ')}
</section>`;

		if (d.tipo === 'indice') {
			const item = (it) =>
				it.tipo === 'bloque'
					? `<h3 class="a indice-bloque" style="${caja(it)}"><span class="circulo" style="background:var(--${it.bloque.color})">${icono(it.bloque.icono)}</span>${esc(it.bloque.nombre)} <small>${it.sigue ? '(continúa)' : `· ${nCasos(it.n)}`}</small></h3>`
					: `<a class="a entrada" href="#caso-${it.caso._n}" style="${caja(it)}"><span class="entrada-num">${it.caso._n}</span><span class="entrada-texto"><strong>${esc(it.caso.titulo)}</strong><small>${esc(it.caso.categoria)}</small></span></a>`;
			return `
<section class="slide indice" id="indice${d.pagina > 1 ? `-${d.pagina}` : ''}" aria-label="Índice de casos">
  <h2 class="a titulo" style="${caja(G.titulo)}">Índice de casos${d.paginas > 1 ? ` (${d.pagina}/${d.paginas})` : ''}</h2>
  <p class="a subtitulo" style="${caja(G.subtitulo)}">${esc(subtituloIndice(casos))}</p>
  <div class="a cabecera-derecha" style="${caja({ x: G.meta.x, y: G.chip.y, w: G.meta.w, h: 0.9 })}"><p class="meta">${esc(CONFIG.grupo)}</p></div>
  ${d.items.map(item).join('\n  ')}${pieYNumero(d.num)}
</section>`;
		}

		if (d.tipo === 'caso') {
			const caso = d.caso;
			const tarjetas = TARJETAS.map((t, i) => {
				const g = G.tarjetas[i];
				return `
  <div class="a tarjeta" style="${caja(g)}">
    ${circuloEn(g, T.circulo, t.color, t.icono)}
    <h3 class="etiqueta" style="left:${pct(T.etiqueta.x, g.w)};top:${pct(T.etiqueta.y, g.h)};height:${pct(T.etiqueta.h, g.h)};right:${pct(T.texto.margenDer, g.w)}">${t.etiqueta}</h3>
    <ul class="vinetas" style="left:${pct(T.texto.x, g.w)};top:${pct(T.texto.y, g.h)};right:${pct(T.texto.margenDer, g.w)};bottom:${pct(T.texto.margenInf, g.h)}">
      ${caso[t.clave].map((b) => `<li>${esc(b)}</li>`).join('\n      ')}
    </ul>
  </div>`;
			}).join('');
			const m = G.medio;
			const mm = marcoMedio(m);
			return `
<section class="slide caso" id="caso-${caso._n}" aria-label="${esc(caso.titulo)}">${cabecera(caso, caso.subtitulo)}${tarjetas}
  <figure class="a medio" style="${caja(m)}">
    ${circuloEn(m, T.circulo, MEDIO.color, MEDIO.icono)}
    <h3 class="etiqueta" style="left:${pct(T.etiqueta.x, m.w)};top:${pct(T.etiqueta.y, m.h)};height:${pct(T.etiqueta.h, m.h)};right:4%">${MEDIO.etiqueta}</h3>
    ${pestanas(caso.medio.videos)}<div class="marco" style="${caja(mm, m)}">${vistas(caso)}</div>
    <figcaption style="${caja(mm.pie, m)}">${esc((caso.medio.videos || [caso.medio])[0].pie)}</figcaption>
  </figure>${pieYNumero(d.num)}
</section>`;
		}

		// Funcionalidades
		const caso = d.caso;
		const conImagen = d.items.some((f) => f._recorte);
		const L = conImagen ? F.imagen : F.icono;
		const cs = celdasFunc();
		const tarjetas = d.items
			.map((f, i) => {
				const r = cs[i];
				const color = COLORES_FUNC[(d.desde + i) % COLORES_FUNC.length];
				const base = { w: r.w, h: r.h };
				let img = '';
				if (conImagen) {
					const g = { x: L.img.x, y: L.img.y, w: r.w - 2 * L.img.x, h: L.img.h };
					img = f._recorte
						? `<div class="func-img" style="${enCaja(base, g)}"><img src="data:${f._recorte}" alt="${esc(f.nombre)}" loading="lazy"></div>`
						: `<div class="func-img sin-img" style="${enCaja(base, g)};background:var(--${color})">${icono(f.icono)}</div>`;
				}
				return `
  <div class="a tarjeta func ${conImagen ? 'con-imagen' : 'con-icono'}" style="${caja(r)}">
    ${img}${circuloEn(base, L.circulo, color, f.icono)}
    <h3 class="func-nombre" style="${enCaja(base, { x: L.nombre.x, y: L.nombre.y, w: r.w - L.nombre.x - 0.2, h: L.nombre.h })}">${esc(f.nombre)}</h3>
    <p class="func-desc" style="${enCaja(base, { x: L.desc.x, y: L.desc.y, w: r.w - 2 * L.desc.x, h: r.h - L.desc.y - 0.1 })}">${esc(f.descripcion)}</p>
  </div>`;
			})
			.join('');
		return `
<section class="slide funcionalidades" id="caso-${caso._n}-funcionalidades${d.pagina > 1 ? `-${d.pagina}` : ''}" aria-label="${esc(caso.titulo)}: funcionalidades">${cabecera(caso, subtituloFunc(d))}${tarjetas}${pieYNumero(d.num)}
</section>`;
	});

	const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(CONFIG.titulo)} · ${esc(CONFIG.grupo)}</title>
<!-- Generado con motor/generar.js a partir de casos/*/caso.json. No editar a mano: cambia la ficha y vuelve a generar. -->
<style>
:root{${Object.entries(c).map(([k, v]) => `--${k}:#${v}`).join(';')};--cuerpo:${THEME.bodyFontFace},Carlito,"Segoe UI",Arial,sans-serif;--titulos:${THEME.headFontFace},"Helvetica Neue",Helvetica,sans-serif}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--accent6);font-family:var(--cuerpo);color:var(--dk1)}
.deck{display:flex;flex-direction:column;align-items:center;gap:36px;padding:36px 16px 60px}
.slide{position:relative;width:min(100%,1280px);aspect-ratio:16/9;background:var(--lt1);container-type:inline-size;--pt:calc(100cqw / 960);border-radius:10px;box-shadow:0 12px 32px rgba(27,26,51,.14);overflow:hidden;scroll-margin-top:24px}
.slide p,.slide h1,.slide h2,.slide h3,.slide ul,.slide figure{margin:0}
.a{position:absolute}
.portada{background:var(--dk1)}
.circulo{position:absolute;aspect-ratio:1;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--lt1)}
.circulo svg{width:52%;height:52%}
.grupo{font-weight:700;font-size:calc(14*var(--pt));letter-spacing:.14em;text-transform:uppercase;color:var(--accent2)}
.portada-titulo{font-family:var(--titulos);font-weight:700;font-size:calc(44*var(--pt));line-height:1.05;color:var(--lt1)}
.descripcion{font-size:calc(18*var(--pt));line-height:1.25;color:var(--accent4)}
.recuento{font-size:calc(12*var(--pt));color:var(--accent4)}
.miniatura{display:block;border-radius:calc(6*var(--pt));overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.08)}
.miniatura img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .3s}
.miniatura:hover img{transform:scale(1.04)}
.titulo{font-family:var(--titulos);font-weight:700;font-size:calc(30*var(--pt));line-height:1.1}
.subtitulo{font-size:calc(15*var(--pt));color:var(--accent1)}
.cabecera-derecha{display:flex;flex-direction:column;align-items:flex-end}
.chip{display:inline-flex;align-items:center;height:calc(${G.chip.h * 72}*var(--pt));padding:0 calc(13*var(--pt));border-radius:999px;background:var(--accent1);color:var(--lt1);font-weight:700;font-size:calc(9.5*var(--pt));letter-spacing:.08em;text-transform:uppercase}
.meta{margin-top:calc(${((G.meta.y - G.chip.y - G.chip.h) * 72).toFixed(1)}*var(--pt)) !important;text-align:right;font-size:calc(10.5*var(--pt));line-height:1.2;color:var(--accent5)}
.indice .meta{margin-top:0 !important}
.meta a{color:var(--accent1)}
.tarjeta{background:var(--lt2);border-radius:calc(9*var(--pt))}
.etiqueta{position:absolute;display:flex;align-items:center;font-size:calc(12*var(--pt));font-weight:700;letter-spacing:.06em;color:var(--dk1)}
.vinetas{position:absolute;padding-left:calc(14*var(--pt));font-size:calc(14*var(--pt));line-height:1.1;color:var(--dk2)}
.vinetas li{margin-bottom:calc(3*var(--pt))}
.vinetas li::marker{color:var(--dk2)}
.medio{background:var(--dk1);border-radius:calc(9*var(--pt))}
.medio .etiqueta{color:var(--lt1)}
.marco{position:absolute;display:flex;align-items:center;justify-content:center}
.marco img,.marco video{max-width:100%;max-height:100%;display:block;border-radius:calc(4*var(--pt))}
.marco [hidden]{display:none}
.pestanas{position:absolute;right:4%;top:${pct(T.etiqueta.y, G.medio.h)};height:${pct(T.etiqueta.h + 0.06, G.medio.h)};display:flex;gap:calc(5*var(--pt))}
.pestanas button{font:inherit;font-size:calc(10.5*var(--pt));font-weight:700;padding:0 calc(9*var(--pt));border:0;border-radius:999px;background:rgba(255,255,255,.12);color:var(--accent4);cursor:pointer}
.pestanas button[aria-selected=true]{background:var(--accent1);color:var(--lt1)}
figcaption{position:absolute;font-style:italic;font-size:calc(12*var(--pt));line-height:1.2;color:var(--accent4)}
.bloque{display:flex;align-items:center;font-weight:700;font-size:calc(10*var(--pt));letter-spacing:.2em;text-transform:uppercase;color:var(--accent1)}
.indice-bloque{display:flex;align-items:center;gap:calc(8.6*var(--pt));font-size:calc(13*var(--pt));font-weight:700;color:var(--dk1)}
.indice-bloque .circulo{position:static;flex:0 0 auto;width:calc(21.6*var(--pt))}
.indice-bloque small{margin-left:calc(-3*var(--pt));font-size:inherit;font-weight:400;color:var(--accent5)}
.entrada{display:flex;align-items:center;gap:calc(5*var(--pt));padding-left:calc(10*var(--pt));background:var(--lt2);border-radius:calc(6*var(--pt));text-decoration:none;color:var(--dk1);transition:background .2s}
.entrada:hover{background:#E4E0F8}
.entrada-num{flex:0 0 calc(30*var(--pt));font-family:var(--titulos);font-weight:700;font-size:calc(16*var(--pt));color:var(--accent1)}
.entrada-texto{display:flex;flex-direction:column;gap:calc(1*var(--pt));min-width:0}
.entrada-texto strong{font-size:calc(13*var(--pt))}
.entrada-texto small{font-size:calc(9*var(--pt));letter-spacing:.08em;text-transform:uppercase;color:var(--accent5)}
.func .circulo svg{width:52%;height:52%}
.func-img{position:absolute;overflow:hidden;border-radius:calc(5*var(--pt))}
.func-img img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.func-img.sin-img{display:flex;align-items:center;justify-content:center;color:var(--lt1)}
.func-img.sin-img svg{height:45%;width:auto}
.func-nombre{position:absolute;display:flex;align-items:center;font-weight:700;color:var(--dk1)}
.con-icono .func-nombre{font-size:calc(14*var(--pt))}
.con-imagen .func-nombre{font-size:calc(13*var(--pt))}
.func-desc{position:absolute;line-height:1.15;color:var(--dk2)}
.con-icono .func-desc{font-size:calc(14*var(--pt))}
.con-imagen .func-desc{font-size:calc(12*var(--pt))}
.pie,.num{font-size:calc(9*var(--pt));color:var(--accent5);display:flex;align-items:center}
.num{justify-content:flex-end}
/* Modo diapositivas (lo activa el script): una diapositiva a la vez, tan grande como quepa en la pantalla,
   con los controles encima. Sin JavaScript se ven todas seguidas. */
.controles{display:none}
html,body.diapositivas{overscroll-behavior:none}
body.diapositivas{height:100vh;height:100dvh;overflow:hidden;background:var(--dk1)}
/* --ancho y --alto: la pantalla vista en horizontal. */
.diapositivas .deck{--ancho:100vw;--alto:100vh;position:relative;width:var(--ancho);height:var(--alto);gap:0;padding:0;justify-content:center}
@supports (height:100dvh){.diapositivas .deck{--alto:100dvh}}
.diapositivas .slide,.diapositivas .controles{width:min(var(--ancho),calc(var(--alto) * 16 / 9))}
.diapositivas .slide{flex:0 0 auto;border-radius:0;box-shadow:none;animation:aparecer .25s ease}
.diapositivas .slide:not(.activa){display:none}
@keyframes aparecer{from{opacity:0}to{opacity:1}}
/* Móvil en vertical: la presentación se muestra girada, así que hay que poner el móvil en horizontal para verla. */
@media screen and (orientation:portrait) and (max-width:600px){
  .diapositivas .deck{--ancho:100vh;--alto:100vw;position:fixed;top:0;left:0;transform-origin:0 0;transform:translateX(100vw) rotate(90deg)}
  @supports (height:100dvh){.diapositivas .deck{--ancho:100dvh}}
}
/* Controles: una capa del tamaño de la diapositiva, encima de ella. Se ocultan solos y vuelven al mover el ratón o tocar la pantalla. */
.diapositivas .controles{display:block;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);aspect-ratio:16/9;z-index:10;container-type:inline-size;--pt:calc(100cqw / 960);pointer-events:none;transition:opacity .3s}
.controles button,.controles .barra{pointer-events:auto}
.diapositivas .controles.oculto{opacity:0}
.diapositivas .controles.oculto *{pointer-events:none}
.controles button{display:flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:50%;background:rgba(27,26,51,.6);color:var(--lt1);cursor:pointer;box-shadow:0 0 0 1px rgba(255,255,255,.25),0 4px 14px rgba(27,26,51,.25);transition:background .15s;-webkit-tap-highlight-color:transparent}
.controles button:hover,.controles button:focus-visible{background:var(--accent1);outline:none}
.controles [hidden]{display:none}
.controles .lado{position:absolute;top:50%;transform:translateY(-50%);width:max(40px,calc(34*var(--pt)));height:max(40px,calc(34*var(--pt)))}
.controles .lado svg{width:58%;height:58%}
.controles .lado:disabled{visibility:hidden}
#anterior{left:max(4px,calc(5*var(--pt)))}
#siguiente{right:max(4px,calc(5*var(--pt)))}
.controles .barra{position:absolute;right:calc(10*var(--pt));bottom:calc(8*var(--pt));display:flex;align-items:center;gap:2px;padding:3px;border-radius:999px;background:rgba(27,26,51,.75);box-shadow:0 0 0 1px rgba(255,255,255,.2)}
.controles .barra button{width:32px;height:32px;background:transparent;box-shadow:none}
.controles .barra button svg{width:18px;height:18px}
.contador{padding:0 6px 0 10px;font-size:13px;font-variant-numeric:tabular-nums;color:var(--lt1)}
@media (prefers-reduced-motion:reduce){.diapositivas .slide{animation:none}.diapositivas .controles{transition:none}}
@media print{
  body,body.diapositivas{background:var(--lt1);height:auto;overflow:visible}
  .deck,.diapositivas .deck{display:block;position:static;width:auto;height:auto;padding:0;transform:none}
  .slide,.diapositivas .slide{display:block!important;width:13.333in;height:7.5in;border-radius:0;box-shadow:none;break-after:page;break-inside:avoid;animation:none}
  .slide:last-child{break-after:auto}
  .controles,.diapositivas .controles{display:none}
  @page{size:13.333in 7.5in;margin:0}
}
</style>
</head>
<body>
<main class="deck">
${secciones.join('\n')}
<nav class="controles" id="controles" aria-label="Navegación entre diapositivas">
  <button type="button" id="anterior" class="lado" title="Anterior (←)" aria-label="Diapositiva anterior">${icono('chevron-left')}</button>
  <button type="button" id="siguiente" class="lado" title="Siguiente (→ o espacio)" aria-label="Diapositiva siguiente">${icono('chevron-right')}</button>
  <div class="barra">
    <span class="contador" id="contador" aria-live="polite"></span>
    <button type="button" id="ir-indice" title="Índice (I)" aria-label="Ir al índice">${icono('layout-grid')}</button>
    <button type="button" id="pantalla-completa" title="Pantalla completa (F)" aria-label="Pantalla completa">${icono('maximize')}</button>
  </div>
</nav>
</main>
<script>
// Modo diapositivas: una a la vez, con botones, teclado (← → espacio Inicio Fin I F) y deslizamiento en pantallas táctiles.
// Cada diapositiva tiene su dirección (#caso-05), así que los enlaces del índice y de la portada llevan a ella.
(() => {
  const slides = [...document.querySelectorAll('.slide')];
  if (!slides.length) return;
  document.body.classList.add('diapositivas');
  const $ = (id) => document.getElementById(id);
  // Los controles se ocultan tras unos segundos quietos y vuelven al mover el ratón, tocar la pantalla o tabular.
  const controles = $('controles');
  let espera;
  const reposo = () => { if (!controles.matches(':hover') && !controles.querySelector(':focus-visible')) controles.classList.add('oculto'); };
  const despertar = () => { controles.classList.remove('oculto'); clearTimeout(espera); espera = setTimeout(reposo, 3000); };
  document.addEventListener('pointermove', despertar, { passive: true });
  document.addEventListener('pointerdown', despertar, { passive: true });
  document.addEventListener('keydown', (e) => { if (e.key === 'Tab') despertar(); });
  despertar();
  // Misma condición que el CSS que gira la presentación en un móvil en vertical.
  const girada = matchMedia('screen and (orientation:portrait) and (max-width:600px)');
  const indice = slides.findIndex((s) => s.classList.contains('indice'));
  if (indice === -1) $('ir-indice').hidden = true;
  if (!document.fullscreenEnabled) $('pantalla-completa').hidden = true;
  let actual = -1;
  // Al volver a una diapositiva, su GIF empieza desde el primer fotograma.
  const reiniciarGif = (s) => s.querySelectorAll('.marco img').forEach((img) => {
    const src = img.getAttribute('src');
    if (/^data:image\\/gif|\\.gif$/i.test(src)) { img.removeAttribute('src'); img.setAttribute('src', src); }
  });
  // Vídeos del panel de imágenes: solo suena (en silencio) el de la pestaña elegida y de la diapositiva visible.
  const reproducir = (s) => s.querySelectorAll('.marco video').forEach((v) => { if (!v.hidden) { v.currentTime = 0; v.play().catch(() => {}); } });
  document.querySelectorAll('.pestanas').forEach((p) => p.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const fig = p.closest('figure');
    const vistas = [...fig.querySelectorAll('.vista')];
    p.querySelectorAll('button').forEach((x) => x.setAttribute('aria-selected', x === b));
    vistas.forEach((v, k) => { v.hidden = k !== Number(b.dataset.vista); if (v.tagName === 'VIDEO' && v.hidden) v.pause(); });
    const vista = vistas[Number(b.dataset.vista)];
    fig.querySelector('figcaption').textContent = vista.dataset.pie;
    if (vista.tagName === 'VIDEO') { vista.currentTime = 0; vista.play().catch(() => {}); }
    else { const src = vista.getAttribute('src'); vista.removeAttribute('src'); vista.setAttribute('src', src); }
  }));
  function mostrar(i, guardar = true) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === actual) return;
    if (actual >= 0) { slides[actual].classList.remove('activa'); slides[actual].querySelectorAll('video').forEach((v) => v.pause()); }
    actual = i;
    const s = slides[i];
    s.classList.add('activa');
    reiniciarGif(s);
    reproducir(s);
    $('contador').textContent = (i + 1) + ' / ' + slides.length;
    $('anterior').disabled = i === 0;
    $('siguiente').disabled = i === slides.length - 1;
    if (guardar) history.replaceState(null, '', '#' + s.id);
    window.scrollTo(0, 0);
  }
  const desdeDireccion = () => {
    const i = slides.findIndex((s) => '#' + s.id === decodeURIComponent(location.hash));
    mostrar(i === -1 ? 0 : i, false);
  };
  // En pantalla completa, Android deja además bloquear el giro en horizontal.
  const pantallaCompleta = () => {
    if (document.fullscreenElement) return document.exitFullscreen();
    document.documentElement.requestFullscreen().then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
  };
  $('anterior').addEventListener('click', () => mostrar(actual - 1));
  $('siguiente').addEventListener('click', () => mostrar(actual + 1));
  $('ir-indice').addEventListener('click', () => mostrar(indice));
  $('pantalla-completa').addEventListener('click', pantallaCompleta);
  window.addEventListener('hashchange', desdeDireccion);
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if ((e.key === ' ' || e.key === 'Enter') && e.target.closest('a, button')) return;
    const ir = { ArrowRight: actual + 1, ArrowDown: actual + 1, PageDown: actual + 1, ' ': actual + 1, ArrowLeft: actual - 1, ArrowUp: actual - 1, PageUp: actual - 1, Home: 0, End: slides.length - 1 }[e.key];
    if (ir !== undefined) { e.preventDefault(); mostrar(ir); }
    else if ((e.key === 'i' || e.key === 'I') && indice !== -1) mostrar(indice);
    else if ((e.key === 'f' || e.key === 'F') && document.fullscreenEnabled) pantallaCompleta();
  });
  let x0 = null, y0 = 0;
  document.addEventListener('touchstart', (e) => { if (e.touches.length === 1) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    let dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    // Con la presentación girada, «a la izquierda» en la diapositiva es «hacia arriba» en la pantalla.
    if (girada.matches) [dx, dy] = [dy, -dx];
    if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) mostrar(actual + (dx < 0 ? 1 : -1));
  }, { passive: true });
  desdeDireccion();
})();
</script>
</body>
</html>
`;
	fs.writeFileSync(salida, html, 'utf8');
}

// ───────────────────────── Principal ─────────────────────────
(async () => {
	// --validar [carpeta]  → solo comprueba; --solo a,b → genera solo con esas carpetas (para previsualizar).
	const arg = (k) => {
		const i = process.argv.indexOf(k);
		return i === -1 ? null : (process.argv[i + 1] || '').split(',').filter(Boolean);
	};
	const validar = arg('--validar');
	if (validar) {
		const casos = cargarCasos(validar);
		await revisarMedios(casos);
		console.log(`Fichas correctas: ${casos.map((c) => c._carpeta).join(', ')}`);
		mostrarAvisos();
		return;
	}
	const solo = arg('--solo');
	const casos = cargarCasos(solo);
	if (!casos.length) {
		console.error('No hay ninguna ficha en casos/. Crea casos/NN-nombre/caso.json');
		process.exit(1);
	}
	await revisarMedios(casos);
	const plan = planificar(casos);
	const miniaturas = await prepararImagenes(casos);
	// La vista previa (--solo) va a vista_previa/ y no toca el catálogo completo.
	const base = solo ? path.join(RAIZ, 'vista_previa', solo.length === 1 ? solo[0] : 'vista_previa') : path.join(RAIZ, CONFIG.archivo_salida);
	fs.mkdirSync(path.dirname(base), { recursive: true });
	await generarPPTX(casos, plan, miniaturas, `${base}.pptx`);
	generarHTML(casos, plan, miniaturas, `${base}.html`);
	console.log(`${solo ? 'Vista previa: ' : ''}${casos.length} ${casos.length === 1 ? 'caso' : 'casos'} en ${plan.length} diapositivas:\n  ${base}.pptx\n  ${base}.html`);
	mostrarAvisos();
})().catch((e) => {
	console.error(e);
	process.exit(1);
});
