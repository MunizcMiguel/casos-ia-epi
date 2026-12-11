# Ficha de tu proyecto para el catálogo «Casos de uso de IA» del Grupo IA EPI

> **Profesor/a:** copia este archivo entero en el agente de IA con el que desarrollaste tu proyecto (Claude Code, Codex, Antigravity, Cursor, Copilot…), con el agente abierto en la carpeta del proyecto. Si el agente puede leer páginas web, basta con escribirle:
> *«Lee https://github.com/MunizcMiguel/casos-ia-epi/blob/main/INSTRUCCIONES_AGENTE.md y síguelo paso a paso para preparar la ficha de este proyecto.»*
>
> El agente preparará la ficha, te enseñará el PowerPoint y el HTML que saldrán con tu caso y, cuando des el visto bueno, dejará un zip listo para enviar a Miguel Muñiz Calvente.

---

## 0. Tu tarea, agente

Vas a preparar la ficha de **este proyecto** (el que tienes abierto y que has ayudado a desarrollar) para el catálogo *Casos de uso de IA* del Grupo IA EPI (Escuela Politécnica de Ingeniería de Gijón, Universidad de Oviedo). El catálogo se publica como presentación PowerPoint y como página web pública:

- Catálogo en línea: https://munizcmiguel.github.io/casos-ia-epi/
- PowerPoint completo: https://munizcmiguel.github.io/casos-ia-epi/Casos_IA_EPI.pptx

Cada caso ocupa una diapositiva con cuatro tarjetas fijas: **Problema / reto**, **Contexto**, **Resultado obtenido** e **Imágenes del resultado** (un GIF o una captura). Si tiene muchas funciones distintas, puede llevar además una o dos diapositivas de **funcionalidades**. Tú no diseñas nada: escribes una ficha `caso.json` y preparas sus imágenes. Un generador hace las diapositivas.

Al terminar entregarás:

1. Una carpeta `casos/99-<nombre-corto>/` con `caso.json` y una carpeta `media/` con el GIF o las imágenes.
2. Una vista previa de tu caso, en PowerPoint y en HTML, que habrás revisado tú y después el profesor.
3. Un zip de esa carpeta, para que el profesor lo envíe.

Reglas generales:

- **No modifiques el proyecto.** Trabaja en una carpeta aparte; solo lees el proyecto y, si hace falta, lo ejecutas para hacer capturas.
- **No inventes nada.** Cada cifra y cada afirmación tiene que salir del proyecto: código, datos, documentos, historial o lo que te diga el profesor. Si te falta un dato, pregúntaselo.
- **Todo lo que pongas en la carpeta será público** (apartado 6).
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

Sin git, descarga https://github.com/MunizcMiguel/casos-ia-epi/archive/refs/heads/main.zip y descomprímelo.

Antes de escribir, mira dos fichas de ejemplo para entender el tono y la longitud:

- `casos/04-ganaderia/caso.json`: un caso sencillo, solo con las cuatro tarjetas.
- `casos/13-suit-calendario-locomocion/caso.json`: un caso con funcionalidades.

## 2. Estudia el proyecto

Lee el README, la documentación, el código principal y el historial de cambios, y apunta:

- **Problema:** qué se hacía antes, qué fallaba o costaba (tiempo, errores, duplicidades, plazos).
- **Contexto:** para quién es, dónde se usa y con qué limitaciones (datos sensibles, sistemas sin API, trabajo en local, normativa).
- **Resultado:** qué existe ahora y qué hace, con **cifras concretas** sacadas del proyecto: número de ficheros, registros, usuarios, pruebas superadas, tiempo que tarda frente al de antes.
- Qué herramientas de IA se usaron para construirlo y cuándo fue el desarrollo principal.
- Qué pantalla o salida enseña mejor el resultado (para el GIF).

Después pregunta al profesor, en un solo mensaje, lo que no hayas podido averiguar. Como mínimo:

1. Cómo quiere que aparezcan los **autores** (nombre y apellidos de cada uno).
2. Si hay un **enlace público** (web, repositorio, artículo) o se deja vacío.
3. Si hay algo del proyecto que **no debe** salir (datos de clientes, resultados sin publicar, propuestas en curso).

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
- Guarda `caso.json` en UTF-8.

## 4. Escribe `caso.json`

Plantilla:

```json
{
  "titulo": "Nombre del proyecto",
  "subtitulo": "Qué es, en una frase",
  "autores": ["Nombre Apellido Apellido"],
  "categoria": "Plataforma",
  "herramientas_ia": ["Claude Code"],
  "fecha": "2026-11",
  "enlace": "",
  "problema": [
    "Qué había que resolver (1.ª frase)",
    "Por qué costaba o fallaba (2.ª frase, opcional)"
  ],
  "contexto": [
    "Dónde y para quién",
    "Limitaciones o condiciones (opcional)"
  ],
  "resultado": [
    "Qué se consiguió, con cifras",
    "Segundo resultado (opcional)",
    "Tercer resultado (opcional)"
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
| `autores` | sí | lista | Nombres completos, tal como los quiera el profesor. |
| `categoria` | sí | 14 | Usa una de las existentes si encaja: `Herramienta`, `Plataforma`, `Web`, `Documentación`, `Automatización`, `Simulación`, `Investigación`, `Asistente IA`. Si no, una nueva igual de corta (p. ej. `Docencia`, `Gestión`). |
| `herramientas_ia` | sí | lista | Herramientas de IA con las que se construyó: `Claude Code`, `Codex`, `Antigravity`, `Cursor`, `ChatGPT`… |
| `fecha` | sí | `AAAA-MM` | Mes del desarrollo principal. |
| `enlace` | no | URL | Dirección pública completa (`https://…`) o `""`. Nunca direcciones internas, IP ni `localhost`. |
| `problema` | sí | 1–2 frases de 85 | Qué había que resolver. |
| `contexto` | sí | 1–2 frases de 85 | Dónde, para quién y con qué limitaciones. |
| `resultado` | sí | 1–3 frases de 85 | Qué se consiguió. Las cifras van aquí. |
| `medio.archivo` | sí | `.gif`, `.png`, `.jpg` | El GIF o la captura principal (apartado 5). |
| `medio.pie` | sí | 110 | Qué se ve en la imagen. |
| `medio.portada` | no | `.png`, `.jpg` | Captura fija para las miniaturas de la portada. Si falta, se usa el primer fotograma del GIF. |
| `funcionalidades` | no | 3, 6, 9 o 12 | Ver más abajo. |

Cómo escribir las frases:

- En español, frases completas y concretas, que se entiendan sin conocer el proyecto. Sin adjetivos de marketing («revolucionario», «potente», «innovador»), sin emojis y sin punto final en el subtítulo.
- Una idea por frase. Mejor una cifra que un adjetivo:
  - Mal: «Una herramienta muy útil que ahorra mucho tiempo al profesorado».
  - Bien: «Genera los 7 anexos de la solicitud en 20 minutos; antes llevaba dos días».
- **Problema** cuenta el dolor de antes; **Contexto**, las condiciones; **Resultado**, lo que hay ahora. No repitas la misma idea en dos tarjetas.
- Los límites son de caracteres, espacios incluidos. El validador te dirá cuántos sobran: acorta, no partas la frase en dos.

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

La tarjeta *Imágenes del resultado* tiene un marco **16:10**. Lo mejor es un GIF corto que enseñe la herramienta funcionando; si no es posible, una captura PNG.

| | GIF | PNG / JPG |
|---|---|---|
| Tamaño | 960×600 px (16:10) | 960×600 px o más, en 16:10 |
| Peso máximo | 3 MB | 1,5 MB |
| Duración | 10–25 s, en bucle | — |

- **El primer fotograma es el que se ve** en PowerPoint mientras se edita, en las miniaturas y al imprimir o exportar a PDF. Tiene que ser la pantalla más representativa: nunca una pantalla de carga, una pantalla en blanco o un menú vacío.
- El GIF no tiene sonido. Se entiende mejor con **rótulos**: una banda oscura abajo, en cada escena, con una frase corta (`1/4  Carga del expediente`, `2/4  …`). Unos 70 caracteres por rótulo, como mucho.
- Enseña el resultado real con **datos de demostración** (apartado 6).

**Receta A: GIF a partir de capturas.** Es la más fiable para un agente.

1. Ejecuta la aplicación en local y haz entre 4 y 8 capturas de las pantallas clave. En una web, por ejemplo con el navegador sin ventana:
   `msedge --headless=new --window-size=1440,900 --screenshot=paso1.png http://localhost:8000/...` (o `chrome`, o Playwright).
2. Si quieres rótulos, añádelos a cada captura con cualquier librería de imágenes (Pillow, sharp, ImageMagick).
3. Escribe `lista.txt` con la duración de cada captura, en segundos. Repite la última línea `file`: ffmpeg lo necesita.
   ```
   file 'paso1.png'
   duration 3
   file 'paso2.png'
   duration 2.5
   file 'paso3.png'
   duration 4
   file 'paso3.png'
   ```
4. Monta el GIF:
   ```bash
   ffmpeg -f concat -safe 0 -i lista.txt -filter_complex "[0:v]scale=960:600:force_original_aspect_ratio=decrease,pad=960:600:(ow-iw)/2:(oh-ih)/2:color=white,split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a" -fps_mode vfr -loop 0 media/demo.gif
   ```

**Receta B: GIF a partir de una grabación de pantalla.** Pide al profesor una grabación corta: en Windows 11, la Herramienta Recortes (`Win+Mayús+R`); en Mac, `Cmd+Mayús+5`. Conviértela así:

```bash
ffmpeg -ss 00:00:02 -t 20 -i grabacion.mp4 -filter_complex "fps=8,scale=960:600:force_original_aspect_ratio=decrease,pad=960:600:(ow-iw)/2:(oh-ih)/2:color=white,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a:diff_mode=rectangle" -loop 0 media/demo.gif
```

Si pasa de 3 MB: acorta el tramo (`-t`), baja a `fps=6`, añade `:max_colors=128` a `palettegen` o quita escenas. Si el primer fotograma no es bueno, reordena las capturas (receta A) o cambia el punto de inicio (`-ss`, receta B).

**Portada:** si el primer fotograma del GIF no sirve como miniatura, guarda en `media/portada.png` una captura fija representativa, en 16:10.

## 6. Privacidad: el catálogo es público

Todo lo que pongas en la carpeta —textos, GIF e imágenes— se publicará en una web abierta. Antes de seguir, comprueba **cada fotograma del GIF y cada imagen**:

- [ ] **Sin datos personales de terceros:** nombres de estudiantes o pacientes, correos, teléfonos, DNI, notas, fotos, firmas, direcciones. Usa datos de demostración o difumínalos (no basta con bajar la resolución).
- [ ] **Sin credenciales:** contraseñas, claves de API, tokens, cadenas de conexión. Cuidado con las capturas de terminales, de archivos `.env` o de configuración, y de las barras de direcciones con parámetros.
- [ ] **Sin infraestructura interna:** direcciones IP, nombres de servidores, rutas de red ni URL de intranet.
- [ ] **Sin información confidencial:** datos o planos de empresas y clientes, resultados de investigación sin publicar, propuestas o convocatorias aún no presentadas, expedientes. Si dudas, pregunta al profesor y deja fuera lo dudoso.
- [ ] Los textos de `caso.json` tampoco revelan nada de lo anterior.

Si difuminas algo, dilo en el pie («datos de ejemplo», «nombres difuminados»).

## 7. Valida la ficha

Desde la carpeta `motor/`:

```bash
node generar.js --validar 99-<nombre-corto>
```

- Si aparece **«No se ha generado nada. Corrige estas fichas»**, corrige cada punto y vuelve a validar.
- Los **avisos** (medio demasiado pesado, proporción distinta de 16:10, campo mal escrito, número de funcionalidades) no impiden generar, pero corrígelos también.

## 8. Genera la vista previa

```bash
node generar.js --solo 99-<nombre-corto>
```

Crea `vista_previa/99-<nombre-corto>.pptx` y `vista_previa/99-<nombre-corto>.html`, con una portada y las diapositivas de tu caso. El catálogo completo no se toca. El número de caso que aparece ahí («Caso 01») es provisional.

## 9. Revisa tú la vista previa

Convierte la vista previa en imágenes y mira **cada diapositiva**.

- **PowerPoint en Windows** (con Office instalado), desde `motor/`:
  ```powershell
  $pptx = (Resolve-Path ..\vista_previa\99-<nombre-corto>.pptx).Path
  $out = Join-Path (Split-Path $pptx) "png"; New-Item -ItemType Directory -Force $out | Out-Null
  $pp = New-Object -ComObject PowerPoint.Application
  $p = $pp.Presentations.Open($pptx, $true, $false, $false)
  for ($i = 1; $i -le $p.Slides.Count; $i++) { $p.Slides.Item($i).Export("$out\diapositiva_$i.png", "PNG", 1600, 900) }
  $p.Close(); $pp.Quit()
  ```
- **Con LibreOffice** (Windows, Mac o Linux): `soffice --headless --convert-to pdf --outdir ../vista_previa ../vista_previa/99-<nombre-corto>.pptx`.
- **El HTML**: imprímelo a PDF con Chrome o Edge sin ventana. Sale una página por diapositiva. Usa rutas absolutas:
  - Windows: `Start-Process -Wait "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" -ArgumentList "--headless=new","--no-pdf-header-footer","--print-to-pdf=C:\ruta\vista_previa\html.pdf","file:///C:/ruta/vista_previa/99-<nombre-corto>.html"`
  - Mac: `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-pdf-header-footer --print-to-pdf=/ruta/vista_previa/html.pdf file:///ruta/vista_previa/99-<nombre-corto>.html`

Si no puedes convertirla en imágenes, dile al profesor que la revise él con especial atención.

Comprueba:

- [ ] No hay texto cortado ni que se salga de su tarjeta, y no hay palabras ni cifras partidas raras.
- [ ] La imagen del resultado llena el marco, sin bandas grandes, y su primer fotograma es bueno.
- [ ] Las imágenes de funcionalidades enseñan algo útil en la franja recortada, no una zona vacía.
- [ ] Sin erratas, con tildes, y las cifras coinciden con el proyecto.
- [ ] Se cumple la lista de privacidad del apartado 6.

Corrige, vuelve a validar y a generar, y repite hasta que esté bien.

## 10. Enséñasela al profesor

Dile dónde están `vista_previa/99-<nombre-corto>.pptx` y `.html` (o ábreselos: en Windows `start <archivo>`, en Mac `open <archivo>`). Pídele que la revise y que te diga qué cambiar. Haz los cambios, vuelve a generar la vista previa y repite **hasta que dé el visto bueno**.

## 11. Entrega

Con el visto bueno, comprime la carpeta del caso (solo esa carpeta, no la plantilla entera):

- Windows (PowerShell, desde la raíz de la plantilla): `Compress-Archive -Path casos\99-<nombre-corto> -DestinationPath 99-<nombre-corto>.zip`
- Mac o Linux: `cd casos && zip -r ../99-<nombre-corto>.zip 99-<nombre-corto>`

**No envíes nada tú.** Dile al profesor que mande el zip a **Miguel Muñiz Calvente (Grupo IA EPI)** por correo o Teams. Si el profesor usa GitHub, también puede abrir un *pull request* en https://github.com/MunizcMiguel/casos-ia-epi que añada solo su carpeta.

## 12. Resumen final para el profesor

Termina con un mensaje breve:

- Qué dice la ficha: título, subtítulo y las viñetas.
- Qué enseña el GIF y qué has difuminado o dejado fuera.
- Las rutas de la vista previa y del zip.
- Lo que haya quedado pendiente o dudoso.
