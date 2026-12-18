# Ficha de tu proyecto para el catálogo «Casos de uso de IA» del Grupo IA EPI

> **Profesor/a:** abre el agente de IA con el que desarrollaste tu proyecto (Claude Code, Codex, Antigravity, Cursor, Copilot…) en la carpeta del proyecto y pégale el texto del apartado *Añade tu caso* de https://github.com/MunizcMiguel/casos-ia-epi. Si no puedes, copia en el agente este archivo entero.
>
> El agente preparará la ficha y te enseñará el PowerPoint y el HTML que saldrán con tu caso: esa vista previa es para ti. Cuando des el visto bueno, dejará un zip listo para enviar a Miguel Muñiz Calvente.

---

## 0. Tu tarea, agente

Vas a preparar la ficha de **este proyecto** (el que tienes abierto y que has ayudado a desarrollar) para el catálogo *Casos de uso de IA* del Grupo IA EPI (Escuela Politécnica de Ingeniería de Gijón, Universidad de Oviedo). El catálogo se publica como presentación PowerPoint y como página web pública:

- Catálogo en línea: https://munizcmiguel.github.io/casos-ia-epi/
- PowerPoint completo: https://munizcmiguel.github.io/casos-ia-epi/Casos_IA_EPI.pptx

Cada caso ocupa una diapositiva con cuatro tarjetas fijas: **Problema / reto**, **Contexto**, **Resultado obtenido** e **Imágenes del resultado** (un GIF o una captura). Si tiene muchas funciones distintas, puede llevar además una o dos diapositivas de **funcionalidades**. Tú no diseñas nada: escribes una ficha `caso.json` y preparas sus imágenes. Un generador hace las diapositivas.

Al terminar entregarás:

1. Una carpeta `casos/99-<nombre-corto>/` con `caso.json` y una carpeta `media/` con el GIF o las imágenes.
2. Una vista previa de tu caso, en PowerPoint y en HTML, que habrás revisado tú y después el profesor. Es para el profesor: no va en el zip.
3. Un zip de esa carpeta, para que el profesor lo envíe.

Reglas generales:

- **No modifiques el proyecto.** Trabaja en una carpeta aparte; solo lees el proyecto y, si hace falta, lo ejecutas para hacer capturas.
- **No inventes nada.** Cada cifra y cada afirmación tiene que salir del proyecto: código, datos, documentos, historial o lo que te diga el profesor. Si te falta un dato, pregúntaselo.
- **Todo lo que pongas en la carpeta del caso será público** (apartado 6).
- No modifiques el generador (`motor/`) ni los casos de otros. Si el generador falla por algo que no es tu ficha, cuéntaselo al profesor.
- Habla con el profesor en español y en frases cortas. Pregúntale solo lo que no puedas averiguar tú.

## 1. Prepara la plantilla

Necesitas **Node.js 18 o superior** (`node --version`) y **git**. Para el GIF, conviene tener **ffmpeg** (`ffmpeg -version`). Si falta algo, dile al profesor cómo instalarlo (en Windows: `winget install OpenJS.NodeJS.LTS`, `winget install Git.Git`, `winget install Gyan.FFmpeg`; en Mac, con Homebrew: `brew install node git ffmpeg`).

Clona la plantilla en una carpeta de trabajo **fuera del proyecto**, por ejemplo en Documentos, e instala el generador:

```bash
git clone --depth 1 https://github.com/MunizcMiguel/casos-ia-epi.git
cd casos-ia-epi/motor
npm install
```

- Si ya la tenías de antes, actualízala con `git pull` en lugar de clonarla otra vez.
- Sin git, descarga https://github.com/MunizcMiguel/casos-ia-epi/archive/refs/heads/main.zip y descomprímelo.
- Si `npm install` avisa de vulnerabilidades, **no ejecutes `npm audit fix`**: cambiaría las versiones del generador. El aviso no afecta a lo que vas a hacer.

Crea también la carpeta `trabajo/` en la raíz de la plantilla, para las capturas y los archivos intermedios. No se sube ni va en el zip.

Antes de escribir, mira dos fichas de ejemplo para entender el tono y la longitud:

- `casos/04-ganaderia/caso.json`: un caso sencillo, solo con las cuatro tarjetas.
- `casos/13-suit-calendario-locomocion/caso.json`: un caso con funcionalidades.

## 2. Estudia el proyecto

Lee el README, la documentación, el código principal y el historial de cambios, y apunta:

- **Problema:** qué se hacía antes, qué fallaba o costaba (tiempo, errores, duplicidades, plazos).
- **Contexto:** para quién es, dónde se usa y con qué limitaciones (datos sensibles, sistemas sin API, trabajo en local, normativa).
- **Resultado:** qué existe ahora y qué hace, con **cifras concretas** sacadas del proyecto: número de ficheros, registros, usuarios, pruebas superadas, tiempo que tarda frente al de antes.
- Qué herramientas de IA se usaron para construirlo y cuándo fue el desarrollo principal. Si el historial no lo deja claro, usa las fechas de los archivos y confírmalo con el profesor.
- Qué pantalla o salida enseña mejor el resultado (para el GIF).

Ojo con lo que ves mientras estudias: las salidas locales, los registros, las bases de datos de prueba o las carpetas vecinas pueden contener material **que no es público** (casos sin publicar, datos reales, documentos internos). Que tú puedas leerlo no significa que pueda salir en la ficha.

Después pregunta al profesor, en un solo mensaje, lo que no hayas podido averiguar. Como mínimo:

1. Cómo quiere que aparezcan los **autores** (nombre y apellidos de cada uno).
2. **Cómo se hacía antes** y qué ha mejorado, con alguna cifra si la tiene: tiempo ahorrado, errores evitados, personas que lo usan.
3. Si hay un **enlace público** (web, repositorio, artículo) o se deja vacío.
4. Si hay algo del proyecto que **no debe** salir (datos de clientes, resultados sin publicar, propuestas en curso).
5. En qué **bloque** del catálogo va (apartado 4), si no está claro: por ejemplo, si se hizo para una empresa (Transferencia) o para el grupo de investigación.

## 3. Crea la carpeta del caso

```
casos/99-<nombre-corto>/
  caso.json
  media/
    demo.gif          ← imagen o GIF del resultado (obligatorio)
    portada.png       ← captura fija representativa (opcional)
    func_*.png        ← capturas de funcionalidades (opcional)
```

- `<nombre-corto>`: en minúsculas, sin tildes ni espacios y con guiones, por ejemplo `99-gestor-practicas`.
- El prefijo `99-` es provisional: el número definitivo lo pone Miguel al integrarlo en el catálogo.
- Crea la carpeta con su `caso.json` a la vez (copia la plantilla del apartado 4): una carpeta sin ficha hace fallar la validación.
- Guarda `caso.json` en UTF-8.
- En `media/` van **solo** los archivos que cita la ficha. Lo demás va a `trabajo/`.

## 4. Escribe `caso.json`

Plantilla:

```json
{
  "titulo": "Nombre del proyecto",
  "subtitulo": "Qué es, en una frase",
  "autores": ["Nombre Apellido Apellido"],
  "bloque": "Docencia",
  "categoria": "Plataforma",
  "herramientas_ia": ["Claude Code"],
  "fecha": "2026-11",
  "enlace": "",
  "problema": [
    "Qué había que resolver (1.ª frase).",
    "Por qué costaba o fallaba (2.ª frase, opcional)."
  ],
  "contexto": [
    "Dónde y para quién.",
    "Limitaciones o condiciones (opcional)."
  ],
  "resultado": [
    "Qué se consiguió, con cifras.",
    "Segundo resultado (opcional).",
    "Tercer resultado (opcional)."
  ],
  "medio": {
    "archivo": "media/demo.gif",
    "pie": "Qué se ve en la imagen o en el GIF",
    "portada": "media/portada.png"
  }
}
```

| Campo | Obligatorio | Límite | Qué poner |
|---|---|---|---|
| `titulo` | sí | 32 caracteres | Nombre del proyecto o de la herramienta. |
| `subtitulo` | sí | 85 | Qué es, en una frase, sin punto final. |
| `autores` | sí | 50 en total | Nombres completos, tal como los quiera el profesor. Si no caben, abrevia («A. García López»). |
| `bloque` | sí | uno de la lista | Para qué sirve el proyecto, escrito exactamente así: `Docencia`, `Investigación`, `Transferencia`, `Solicitudes y convocatorias`, `Gestión` o `Webs`. Ver la tabla de abajo. |
| `categoria` | sí | 14 | Qué tipo de cosa es: `Herramienta`, `Plataforma`, `Web`, `Documentación`, `Automatización`, `Simulación`, `Base de datos` o `Asistente IA`. Si no encaja ninguna, otra igual de corta, pero que no repita el bloque. |
| `herramientas_ia` | sí | 50 en total | Herramientas de IA con las que se construyó: `Claude Code`, `Codex`, `Antigravity`, `Cursor`, `ChatGPT`… Solo las principales. |
| `fecha` | sí | `AAAA-MM` | Mes del desarrollo principal. |
| `enlace` | no | URL | Dirección pública completa (`https://…`) o `""`. Nunca direcciones internas, IP ni `localhost`. Si es larga, en la diapositiva se ve solo el dominio (`github.com/…`), pero el enlace lleva a la dirección completa. Si hay varios, una lista con su texto: `[{ "texto": "Portal", "url": "https://…" }, { "texto": "Explorador", "url": "https://…" }]`. |
| `problema` | sí | 1–2 frases de 85 | Qué había que resolver. |
| `contexto` | sí | 1–2 frases de 85 | Dónde, para quién y con qué limitaciones. |
| `resultado` | sí | 1–3 frases de 85 | Qué se consiguió. Las cifras van aquí. |
| `medio.archivo` | sí | `.gif`, `.png`, `.jpg` | El GIF o la captura principal (apartado 5). |
| `medio.pie` | sí | 110 | Qué se ve en la imagen, sin punto final. |
| `medio.portada` | no | `.png`, `.jpg` | Captura fija que se usa como miniatura **sobre el fondo oscuro** de la portada del catálogo: elige una pantalla clara y con contraste. Si falta, se usa el primer fotograma del GIF. |
| `medio.videos` | no | 1 o 2 | Vídeos cortos (`.mp4`, menos de 3 MB, mejor a 960 px de ancho y sin sonido), cada uno con `archivo`, `titulo` (máx. 14 caracteres, es el texto de su pestaña), `pie` y `portada` (un fotograma en `.jpg` o `.png`). En la web salen como pestañas del panel de imágenes y el primero se reproduce solo; en el PowerPoint, uno junto a otro. |
| `funcionalidades` | no | 3, 6, 9 o 12 | Ver más abajo. |

El **bloque** se elige por la finalidad del proyecto, no por la tecnología (una web puede ir en cualquier bloque). Cada caso va en uno solo:

| Bloque | Qué va en él | Ejemplos del catálogo |
|---|---|---|
| `Docencia` | Asignaturas, materiales, evaluación, estudiantes | DOCENT-IA, Paso |
| `Investigación` | Cálculo y datos de un grupo de investigación | FatigueMaster, Simus CalculiX |
| `Transferencia` | Trabajos para una empresa o una institución externa, cátedras | cintIA, ClaudeSolid, EnergIA Xixón |
| `Solicitudes y convocatorias` | La IA redacta o rellena documentos para una convocatoria: proyectos, evaluaciones, currículum | Plataformas de solicitudes, Solicitud DOCENTIA, CVN automático |
| `Gestión` | Trámites, horarios, economía, gestión de la universidad | Gestión económica Uniovi y FUO, Convalidaciones Erasmus Web |
| `Webs` | Webs de grupos, asociaciones y cátedras | Web AECAME, Web DyMaSt, Web Cátedra Ikerlan |

Si dudas entre dos, pregúntale al profesor.

Cómo escribir las frases:

- En español, frases completas y concretas, que se entiendan sin conocer el proyecto. Sin adjetivos de marketing («revolucionario», «potente», «innovador») y sin emojis.
- Las viñetas de las tres tarjetas **terminan en punto**. El subtítulo, el pie y los textos de las funcionalidades, **sin punto final**.
- Una idea por frase. Mejor una cifra que un adjetivo:
  - Mal: «Una herramienta muy útil que ahorra mucho tiempo al profesorado».
  - Bien: «Genera los 7 anexos de la solicitud en 20 minutos; antes llevaba dos días».
- **Problema** cuenta el dolor de antes; **Contexto**, las condiciones; **Resultado**, lo que hay ahora. No repitas la misma idea en dos tarjetas.
- Los límites son de caracteres, espacios incluidos. Si te pasas, el validador te dice cuántos sobran: acorta la frase, no la partas en dos.

### Funcionalidades (opcional)

Solo si el proyecto tiene varias funciones distintas que merezca la pena enseñar. Pon **3, 6, 9 o 12**: con otro número queda una fila de tarjetas incompleta (caben 6 por diapositiva).

```json
"funcionalidades": [
  { "nombre": "Sincronización con el SIES", "descripcion": "Descarga el calendario oficial y lo guarda en local", "icono": "refresh-cw", "imagen": "media/func_sies.png" },
  { "nombre": "Carga de un .ics local", "descripcion": "Alternativa sin conexión: subir un calendario exportado a mano", "icono": "upload" }
]
```

- `nombre`: 30 caracteres como máximo; `descripcion`: 90.
- `icono`: el nombre de un icono de https://lucide.dev/icons (por ejemplo `calendar`, `file-text`, `bar-chart-3`, `users`, `bot`, `search`). El validador comprueba que exista.
- `imagen` (opcional): captura de esa función. Se recorta a una **franja apaisada de proporción 2,8:1 tomada desde arriba**: deja lo importante en la parte superior o prepara la imagen ya con esa forma (por ejemplo, 1200×430 px). Si una tarjeta de la diapositiva lleva imagen y otra no, la que no la lleva muestra su icono en grande sobre un fondo de color.

## 5. Imágenes y GIF

La tarjeta *Imágenes del resultado* tiene un marco **16:10** sobre fondo oscuro. Lo mejor es un GIF corto que enseñe la herramienta funcionando; si no es posible, una captura PNG.

| | GIF | PNG / JPG |
|---|---|---|
| Tamaño | 960×600 px (16:10) | 960×600 px o más, en 16:10 |
| Peso máximo | 3 MB | 1,5 MB |
| Duración | 10–25 s, en bucle | — |

- **El primer fotograma es el que se ve** en PowerPoint mientras se edita, en las miniaturas y al imprimir o exportar a PDF. Tiene que ser la pantalla más representativa: nunca una pantalla de carga, una pantalla en blanco o un menú vacío.
- El GIF no tiene sonido. Se entiende mejor con **rótulos**: una banda oscura abajo, en cada escena, con una frase corta (`1/4  Carga del expediente`, `2/4  …`). Unos 70 caracteres por rótulo, como mucho.
- Para que la banda no tape la parte de abajo de la pantalla, **no la pongas encima: añádela debajo**. Captura en 16:9 (por ejemplo, 1440×810), reduce a 960×540 y añade debajo una banda de 60 px: el resultado mide 960×600 (16:10).
- Enseña el resultado real con **datos de demostración** (apartado 6), y **mira cada captura** antes de usarla.

**Receta A: GIF a partir de capturas.** Es la más fiable para un agente. Trabaja en `trabajo/` y usa siempre **rutas absolutas**.

1. Ejecuta la aplicación en local y haz entre 4 y 8 capturas de las pantallas clave. En una web, con el navegador sin ventana. Usa una carpeta de perfil propia (`--user-data-dir`), para no tocar el navegador abierto del profesor:
   - Windows (PowerShell). Con `Start-Process -Wait`, porque llamado directamente, Edge vuelve antes de escribir el archivo o falla con rutas relativas:
     ```powershell
     Start-Process -Wait "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" -ArgumentList "--headless=new","--hide-scrollbars","--user-data-dir=C:\ruta\casos-ia-epi\trabajo\perfil","--window-size=1440,810","--screenshot=C:\ruta\casos-ia-epi\trabajo\paso1.png","http://localhost:8000/..."
     ```
   - Mac: `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --user-data-dir=/ruta/casos-ia-epi/trabajo/perfil --window-size=1440,810 --screenshot=/ruta/casos-ia-epi/trabajo/paso1.png "http://localhost:8000/..."`

   Así solo se captura **la primera pantalla de una dirección**. Para pulsar botones, rellenar formularios o emular un móvil, usa un script de automatización del navegador (Playwright o el protocolo de DevTools). Si no es posible, pide al profesor las capturas o una grabación (receta B).
2. Si quieres rótulos, añade la banda a cada captura con cualquier librería de imágenes (Pillow, sharp, ImageMagick).
3. Escribe `trabajo/lista.txt` con la duración de cada captura, en segundos. Repite la última línea `file`: ffmpeg lo necesita.
   ```
   file 'paso1.png'
   duration 3
   file 'paso2.png'
   duration 2.5
   file 'paso3.png'
   duration 4
   file 'paso3.png'
   ```
4. Monta el GIF desde `trabajo/`. Si alguna captura no es 16:10, se rellena con bandas del color de la tarjeta. `-reinit_filter 0` evita que se pierdan escenas cuando las capturas tienen tamaños distintos:
   ```bash
   ffmpeg -reinit_filter 0 -f concat -safe 0 -i lista.txt -filter_complex "[0:v]scale=960:600:force_original_aspect_ratio=decrease,pad=960:600:(ow-iw)/2:(oh-ih)/2:color=0x1B1A33,split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a" -fps_mode vfr -loop 0 ../casos/99-<nombre-corto>/media/demo.gif
   ```
   Mensajes como `Duped color` son normales: no indican ningún error.

**Receta B: GIF a partir de una grabación de pantalla.** Pide al profesor una grabación corta: en Windows 11, la Herramienta Recortes (`Win+Mayús+R`); en Mac, `Cmd+Mayús+5`. Guárdala en `trabajo/` y conviértela así:

```bash
ffmpeg -ss 00:00:02 -t 20 -i grabacion.mp4 -filter_complex "fps=8,scale=960:600:force_original_aspect_ratio=decrease,pad=960:600:(ow-iw)/2:(oh-ih)/2:color=0x1B1A33,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a:diff_mode=rectangle" -loop 0 ../casos/99-<nombre-corto>/media/demo.gif
```

Si pasa de 3 MB: acorta el tramo (`-t`), baja a `fps=6`, añade `:max_colors=128` a `palettegen` o quita escenas. Si el primer fotograma no es bueno, reordena las capturas (receta A) o cambia el punto de inicio (`-ss`, receta B).

**Portada:** si el primer fotograma del GIF no sirve como miniatura, guarda en `media/portada.png` una captura fija representativa, en 16:10, clara y con contraste.

## 6. Privacidad: el catálogo es público

Todo lo que pongas en la carpeta del caso —textos, GIF e imágenes— se publicará en una web abierta. Antes de seguir, comprueba **cada fotograma del GIF y cada imagen**:

- [ ] **Sin datos personales de terceros:** nombres de estudiantes o pacientes, correos, teléfonos, DNI, notas, fotos, firmas, direcciones. Usa datos de demostración o difumínalos (no basta con bajar la resolución).
- [ ] **Sin credenciales:** contraseñas, claves de API, tokens, cadenas de conexión. Cuidado con las capturas de terminales, de archivos `.env` o de configuración, y de las barras de direcciones con parámetros.
- [ ] **Sin infraestructura interna:** direcciones IP, nombres de servidores, rutas de red ni URL de intranet.
- [ ] **Sin información confidencial:** datos o planos de empresas y clientes, resultados de investigación sin publicar, propuestas o convocatorias aún no presentadas, expedientes. Si dudas, pregunta al profesor y deja fuera lo dudoso.
- [ ] **Solo este proyecto:** en las capturas no aparecen otros proyectos, pestañas, notificaciones ni salidas locales con material sin publicar.
- [ ] Los textos de `caso.json` tampoco revelan nada de lo anterior.

Si difuminas algo, dilo en el pie («datos de ejemplo», «nombres difuminados»).

## 7. Valida la ficha

Desde la carpeta `motor/`:

```bash
node generar.js --validar 99-<nombre-corto>
```

- Si aparece **«No se ha generado nada. Corrige estas fichas»**, corrige cada punto y vuelve a validar.
- Los **avisos** (medio demasiado pesado, proporción distinta de 16:10, campo mal escrito, número de funcionalidades, punto final en el subtítulo) no impiden generar, pero corrígelos también.

## 8. Genera la vista previa

Antes de la vista previa definitiva, actualiza la plantilla (`git pull` en su raíz) y vuelve a validar: el generador puede haber cambiado desde que la clonaste.

```bash
node generar.js --solo 99-<nombre-corto>
```

Crea `vista_previa/99-<nombre-corto>.pptx` y `vista_previa/99-<nombre-corto>.html`, con una portada y las diapositivas de tu caso. El catálogo completo no se toca. El número de caso que aparece ahí («Caso 01») es provisional.

## 9. Revisa tú la vista previa

Convierte la vista previa en imágenes y mira **cada diapositiva**.

- **PowerPoint en Windows** (con Office instalado), desde `motor/`. Al final cierra solo la vista previa, sin cerrar PowerPoint si el profesor lo tenía abierto:
  ```powershell
  $pptx = (Resolve-Path ..\vista_previa\99-<nombre-corto>.pptx).Path
  $out = Join-Path (Split-Path $pptx) "png"; New-Item -ItemType Directory -Force $out | Out-Null
  $pp = New-Object -ComObject PowerPoint.Application
  $p = $pp.Presentations.Open($pptx, $true, $false, $false)
  for ($i = 1; $i -le $p.Slides.Count; $i++) { $p.Slides.Item($i).Export("$out\diapositiva_$i.png", "PNG", 1600, 900) }
  $p.Close(); if ($pp.Presentations.Count -eq 0) { $pp.Quit() }
  ```
- **Con LibreOffice** (Windows, Mac o Linux): `soffice --headless --convert-to pdf --outdir ../vista_previa ../vista_previa/99-<nombre-corto>.pptx`.
- **El HTML**: en el navegador se ve una diapositiva cada vez. Para revisarlas todas, imprímelo a PDF con Chrome o Edge sin ventana: sale una página por diapositiva. Usa rutas absolutas y un perfil propio:
  - Windows: `Start-Process -Wait "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" -ArgumentList "--headless=new","--no-pdf-header-footer","--user-data-dir=C:\ruta\casos-ia-epi\trabajo\perfil","--print-to-pdf=C:\ruta\casos-ia-epi\vista_previa\html.pdf","file:///C:/ruta/casos-ia-epi/vista_previa/99-<nombre-corto>.html"`
  - Mac: `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-pdf-header-footer --user-data-dir=/ruta/casos-ia-epi/trabajo/perfil --print-to-pdf=/ruta/casos-ia-epi/vista_previa/html.pdf file:///ruta/casos-ia-epi/vista_previa/99-<nombre-corto>.html`
- Si solo puedes ver imágenes, pasa los PDF a PNG, por ejemplo con PyMuPDF (`pip install pymupdf`; `page.get_pixmap(dpi=100).save(...)`) o con `pdftoppm -png -r 100 archivo.pdf pagina`.

Si no puedes convertirla en imágenes, dile al profesor que la revise él con especial atención.

Comprueba:

- [ ] No hay texto cortado ni que se salga de su tarjeta, y no hay palabras ni cifras partidas raras.
- [ ] La imagen del resultado llena el marco, sin bandas grandes, y su primer fotograma es bueno.
- [ ] Las imágenes de funcionalidades enseñan algo útil en la franja recortada, no una zona vacía.
- [ ] La miniatura de la portada se distingue bien sobre el fondo oscuro.
- [ ] El pie describe lo que de verdad se ve en el GIF.
- [ ] Sin erratas, con tildes, y las cifras coinciden con el proyecto.
- [ ] Se cumple la lista de privacidad del apartado 6.

Corrige, vuelve a validar y a generar, y repite hasta que esté bien.

## 10. Enséñasela al profesor

Dile dónde están `vista_previa/99-<nombre-corto>.pptx` y `.html` (o ábreselos: en Windows `start <archivo>`, en Mac `open <archivo>`). Pídele que la revise y que te diga qué cambiar. Haz los cambios, vuelve a generar la vista previa y repite **hasta que dé el visto bueno**.

## 11. Entrega

Con el visto bueno, comprime la carpeta del caso (solo esa carpeta, no la plantilla entera). Si repites la entrega, el zip se sobrescribe:

- Windows (PowerShell, desde la raíz de la plantilla): `Compress-Archive -Force -Path casos\99-<nombre-corto> -DestinationPath 99-<nombre-corto>.zip`
- Mac o Linux: `rm -f 99-<nombre-corto>.zip && cd casos && zip -r ../99-<nombre-corto>.zip 99-<nombre-corto>`

**No envíes nada tú.** Dile al profesor que mande el zip a **Miguel Muñiz Calvente (Grupo IA EPI)** por correo o Teams. Si el profesor usa GitHub, también puede abrir un *pull request* en https://github.com/MunizcMiguel/casos-ia-epi que añada **solo** su carpeta `casos/99-<nombre-corto>/` (git ya ignora `trabajo/`, `vista_previa/` y los zip).

## 12. Resumen final para el profesor

Termina con un mensaje breve:

- Qué dice la ficha: título, subtítulo y las viñetas.
- Qué enseña el GIF y qué has difuminado o dejado fuera.
- Las rutas completas de la vista previa (`.pptx` y `.html`) y del zip. Recuérdale que la vista previa es suya y no hace falta enviarla, y que si borra la carpeta de la plantilla se borra también la vista previa: si quiere conservarla, que la copie antes.
- Lo que haya quedado pendiente o dudoso.
