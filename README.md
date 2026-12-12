# Casos de uso de IA · Grupo IA EPI

Catálogo de proyectos reales que el profesorado de la Escuela Politécnica de Ingeniería de Gijón (Universidad de Oviedo) ha desarrollado con agentes de IA. Cada caso cuenta el problema, su contexto, el resultado y una demostración en GIF.

- **Catálogo en línea:** https://munizcmiguel.github.io/casos-ia-epi/
- **PowerPoint:** https://munizcmiguel.github.io/casos-ia-epi/Casos_IA_EPI.pptx

Las dos versiones se generan a la vez desde una misma fuente, una ficha `caso.json` por proyecto, así que siempre tienen el mismo contenido.

Los casos se agrupan en seis bloques, según para qué sirven: **Docencia**, **Investigación**, **Transferencia**, **Solicitudes y convocatorias**, **Gestión** y **Otras**. El índice los muestra agrupados y cada caso lleva su bloque encima del título. Un bloque sin casos no aparece.

La web se ve como una presentación, una diapositiva cada vez y tan grande como quepa en la pantalla: se pasa con las flechas de los lados de la diapositiva (se ocultan solas y vuelven al mover el ratón o tocar la pantalla), con las flechas del teclado o deslizando el dedo en el móvil. En un móvil en vertical la presentación sale girada, para verla en horizontal. `I` lleva al índice y `F` pone la pantalla completa (en Android, además, la deja fija en horizontal). Cada diapositiva tiene su propia dirección (por ejemplo, `…/casos-ia-epi/#caso-05`) para enlazarla directamente. Al imprimir, salen todas, una por página.

## Añade tu caso

No hace falta que escribas ni diseñes nada: lo prepara el mismo agente de IA con el que desarrollaste el proyecto. Al terminar tendrás:

- una **vista previa** con tus diapositivas, en PowerPoint y en HTML, que es para ti;
- un **zip** con la carpeta de tu caso, para enviárselo a Miguel Muñiz Calvente.

Pasos:

1. Abre ese agente (Claude Code, Codex, Antigravity, Cursor…) en la carpeta de tu proyecto.
2. Copia este texto y pégaselo:

   ```text
   Quiero añadir este proyecto al catálogo «Casos de uso de IA» del Grupo IA EPI
   (Escuela Politécnica de Ingeniería de Gijón, Universidad de Oviedo).

   Las instrucciones están en
   https://github.com/MunizcMiguel/casos-ia-epi/blob/main/INSTRUCCIONES_AGENTE.md
   Léelas enteras antes de empezar y síguelas paso a paso. Si no puedes abrir
   páginas web, clona https://github.com/MunizcMiguel/casos-ia-epi.git en una
   carpeta fuera de este proyecto y lee ahí INSTRUCCIONES_AGENTE.md.

   Al terminar quiero dos cosas:
   1. Una vista previa con mis diapositivas, en PowerPoint y en HTML. Ábremela
      y haz los cambios que te pida hasta que te dé el visto bueno.
   2. Un zip solo con la carpeta de mi caso, para enviárselo a Miguel Muñiz Calvente.
   Dime dónde has dejado las dos cosas.

   No modifiques nada de este proyecto y no envíes nada tú. Lo que vaya en el
   zip se publicará en una web abierta: sin datos personales, claves ni
   información confidencial. Pregúntame lo que no puedas averiguar.
   ```

3. El agente te hará algunas preguntas y te enseñará tus diapositivas. Revísalas y pídele los cambios que quieras.
4. Cuando te gusten, envía el zip a Miguel Muñiz Calvente por correo o Teams. La vista previa no hace falta enviarla: guárdala o enséñala cuando quieras.

Si tienes varios proyectos, repite los pasos en cada uno, con el agente abierto en su carpeta. Cada proyecto lleva su propio zip.

Lo que entregues se publicará en la web abierta: el agente comprueba que no haya datos personales, claves ni información confidencial, pero la revisión final es tuya.

## Para quien mantiene el catálogo

Requisitos: Node.js 18 o superior.

```bash
cd motor
npm install
node generar.js --validar            # comprueba todas las fichas
node generar.js                      # genera Casos_IA_EPI.pptx y Casos_IA_EPI.html en la raíz
node generar.js --solo 04-ganaderia  # vista previa de un caso en vista_previa/
```

Para integrar un caso recibido:

1. Descomprime el zip en `casos/`.
2. Comprueba que el campo `bloque` de la ficha es el adecuado y renombra la carpeta con el prefijo que le toque. Los casos se ordenan por bloque (en el orden de `motor/config.json`) y, dentro de cada bloque, alfabéticamente por carpeta; se numeran según ese orden. El prefijo solo decide la posición dentro del bloque: `05b-…` va detrás de `05-…`.
3. Ejecuta `node generar.js --validar` y luego `node generar.js`, y revisa el resultado.
4. Haz *commit* y *push* a `main`. GitHub Actions vuelve a generar el catálogo y publica la web en unos minutos (ver `.github/workflows/publicar.yml`).

Las carpetas que empiezan por `_` se ignoran, salvo que se pidan con `--solo`.

## Estructura

```
casos/<NN-nombre>/caso.json      ficha del caso (textos)
casos/<NN-nombre>/media/         GIF e imágenes
motor/generar.js                 generador del PPTX y del HTML: estilo, geometría y validación
motor/config.json                título, grupo, institución, pie y bloques (nombre, icono y orden)
motor/lib/apply_theme.js         escribe los colores del tema en el PPTX
INSTRUCCIONES_AGENTE.md          lo que siguen los agentes para preparar una ficha
```

Los colores, las fuentes y los límites de texto se definen en un solo sitio: el principio de `motor/generar.js`.

## Créditos

- Generador y casos: Miguel Muñiz Calvente, con Claude Code.
- `motor/lib/apply_theme.js` procede de la *skill* `pptx` de Anthropic y se distribuye con licencia Apache 2.0 (ver `motor/lib/LICENSE-apply_theme.txt`).
- Dependencias: [PptxGenJS](https://github.com/gitbrent/PptxGenJS) (MIT), [sharp](https://github.com/lovell/sharp) (Apache 2.0) e iconos [Lucide](https://lucide.dev) (ISC).
