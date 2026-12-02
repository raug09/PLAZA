# Skills de diseño en PLAZA

El proyecto tiene dos skills de diseño instaladas en `.claude/skills/`. Tienen papeles distintos.

| Skill | Papel en PLAZA | Cómo se activa |
| --- | --- | --- |
| **Impeccable** (`impeccable`) | **Autoridad de diseño.** Trabaja sobre `PRODUCT.md` y `DESIGN.md`, respeta el brandboard y tiene el revisor automático después de cada edición. | Sola cuando se trabaja en diseño, o con `/impeccable <comando>` |
| **taste-skill** (`design-taste-frontend`, v2.5.1, licencia MIT) | **Segunda opinión con navegador real.** Sus verificadores encuentran problemas de accesibilidad, contraste, tamaño táctil, bordes y textos. | Solo a mano: `/design-taste-frontend` |

## Por qué taste-skill no es la autoridad de diseño

taste-skill está hecha para construir sitios nuevos desde cero, con un estilo propio que reparte paletas y tipografías al azar. Varias de sus reglas contradicen decisiones confirmadas de PLAZA:

- **Prohíbe el violeta** en el diseño. El Violeta Vibrante es el color principal del brandboard.
- **Reparte paleta y tipografía.** PLAZA ya tiene las suyas: el brandboard, KidDos y Montserrat.
- **Fondos planos y claros fuera de la tecnología** (sin grano, sin páginas oscuras). El norte de PLAZA es una *plaza de mercado de noche*.
- **Fotos de stock de "reemplazo"** cuando no hay fotos del producto. En una tienda, eso haría creer que son piezas de PLAZA (PRODUCT.md: no inventar).
- **Contactos falsos** (`.example`, sin teléfono real). PLAZA vende por su WhatsApp real.
- Prohíbe la **barra de anuncio en movimiento** y la **inclinación**, y exige **una sección por pantalla**. Los letreros inclinados y el cocodrilo rotado son parte de la identidad.

Por eso tiene `disable-model-invocation: true`: nunca se carga sola. Cuando se use, sus hallazgos de estilo que choquen con `DESIGN.md` o con el brandboard se descartan. Gana el brandboard.

## Cómo la usamos

1. **Revisión técnica antes de publicar y después de cambios grandes.** Corre su verificador sobre el sitio en marcha (`npm run build && npm start`):

   ```bash
   K=.claude/skills/design-taste-frontend
   node $K/scripts/consistency.mjs http://localhost:3000/ --quick --widths 1440,390 \
     --profile .taste-skill/chrome-check --page product \
     --category "joyería, bisutería y tufting hechos a mano" --primary "Agregar al carrito"
   ```

   Se adoptan los hallazgos de **accesibilidad y calidad**: `text-contrast`, `tap-size`, `skip-link`, `focus-*`, `share-meta`, `form-fields`, `overlap-text`, `container-edges`, `off-viewport` y `collide`. Los de **doctrina de estilo** se ignoran: `tilt`, `marquee`, `photo-repeat` del cocodrilo, `one-section`, `section-height`, `card-layout`, `no-visual`, `photo-set` y cualquier crítica al violeta o al fondo oscuro.

2. **Revisión de textos:** `node $K/scripts/copy-lint.mjs <página.html> --kind product`. Sus listas de palabras están pensadas para inglés, así que en español sirve como pista, no como regla.

3. **Lecturas de referencia:** `references/copy-voice.md`, `references/motion.md`, `references/perf.md` y `references/system.md` (formularios, teclado, metadatos) traen buenas prácticas compatibles con PLAZA.

4. **No usar** su reparto (`start.mjs deal`, `deal.mjs`), sus fotos de reemplazo (`photos.mjs`), sus efectos ni escenas, ni su *gate* como condición para publicar.

### En sesiones en la nube

El contenedor corre como root y Chrome no arranca sin `--no-sandbox`. Esta skill no pasa esa opción y sus archivos no se editan, así que se usa un envoltorio fuera del repositorio:

```bash
printf '#!/bin/sh\nexec /opt/pw-browsers/chromium --no-sandbox "$@"\n' > /tmp/chrome-nosandbox
chmod +x /tmp/chrome-nosandbox
export CHROME_PATH=/tmp/chrome-nosandbox
```

En tu computador no hace falta: usa tu Chrome normal.

## Registro de la primera revisión (2026-12-02)

El verificador marcó 89 fallas y 45 avisos en el inicio. Después de leer cada una:

- **Corregidas (6):** enlace "Saltar al contenido" para teclado, insignias de producto con fondo opaco (contraste), datos para compartir en redes (imagen 1200×630, `theme-color`, tarjeta de Twitter), cocodrilo del pie ya no se encima con el texto, estado de la suscripción para lectores de pantalla y la palabra PLAZA del fondo ya no se corta en el borde.
- **Falsos positivos:** "VER TODO" tomado como texto de relleno (`TODO` en inglés), el resplandor decorativo del hero que "se sale de su panel" y el carrito cerrado, que está fuera de pantalla a propósito (inerte).
- **De estilo, descartadas:** márgenes laterales "de 64 a 120 px" (PLAZA usa 48 px a cada lado, iguales), inclinación, barra de anuncio, una sección por pantalla, repetición del cocodrilo y todo lo que pide quitar el violeta o el fondo oscuro.
- **Aceptadas como avisos:** enlaces del pie con 32 px de alto (cumplen el mínimo de 24 px de WCAG 2.2; las tarjetas de producto tienen además la foto como objetivo grande).

