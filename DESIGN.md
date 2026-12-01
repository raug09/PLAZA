---
name: PLAZA
description: Esencia artesanal. Joyería, bisutería y tufting hechos a mano en Guarne, Antioquia.
colors:
  violeta-vibrante: "#7b46f8"
  cian-brillante: "#59dbff"
  rosa-chicle: "#ff51cc"
  amarillo-limon: "#ffee03"
  noche: "#0c0a12"
  noche-puesto: "#141120"
  noche-toldo: "#1d1930"
  linea-sombra: "#2a2540"
  crema-papel: "#f3e8d8"
  lavanda-gris: "#a49fb8"
typography:
  display:
    fontFamily: "KidDos, Chewy, Montserrat, sans-serif"
    fontSize: "clamp(3.5rem, 9vw, 8.5rem)"
    fontWeight: 400
    lineHeight: 0.85
    letterSpacing: "0em"
  headline:
    fontFamily: "KidDos, Chewy, Montserrat, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 400
    lineHeight: 0.9
  title:
    fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.14em"
  label-sm:
    fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.2em"
  numeral:
    fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif"
    fontWeight: 800
    letterSpacing: "-0.02em"
rounded:
  control: "1rem"
  container: "1.5rem"
  pill: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  section: "112px"
components:
  button-primary:
    backgroundColor: "{colors.amarillo-limon}"
    textColor: "{colors.noche}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
  button-violet:
    backgroundColor: "{colors.violeta-vibrante}"
    textColor: "#ffffff"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.crema-papel}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
  field:
    backgroundColor: "{colors.noche-puesto}"
    textColor: "{colors.crema-papel}"
    rounded: "{rounded.control}"
    padding: "12px 16px"
  card:
    backgroundColor: "{colors.noche-puesto}"
    textColor: "{colors.crema-papel}"
    rounded: "{rounded.container}"
    padding: "24px"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.crema-papel}"
    rounded: "{rounded.pill}"
    padding: "8px 20px"
  chip-active:
    backgroundColor: "{colors.amarillo-limon}"
    textColor: "{colors.noche}"
    rounded: "{rounded.pill}"
    padding: "8px 20px"
  badge:
    backgroundColor: "{colors.noche}"
    textColor: "{colors.amarillo-limon}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
---

# Design System: PLAZA

## Overview

**Creative North Star: "Plaza de mercado de noche"**

PLAZA se ve como una plaza encendida de noche. El fondo es un cielo casi negro con un tinte violeta. Sobre él se arman los puestos: bloques planos de color saturado, uno por cada técnica. Cada colección es un puesto distinto (joyería violeta, bisutería rosa, tufting cian), y caminar por el sitio es pasar de un puesto a otro. El cocodrilo es el vecino que aparece en todas partes: en el logo, como silueta cuando todavía no hay foto y escondido en las esquinas.

El ambiente es **hecho a mano, juguetón y creativo**. La mano se nota en la tipografía de títulos (KidDos, trazo de marcador), en el grano sutil que cubre los bloques de color y en el cocodrilo dibujado. Lo juguetón vive en el movimiento: los botones saltan, las flechas giran y el logo flota. Lo creativo es que nada es uniforme: cada puesto tiene su color y la plaza crece cuando llega una técnica nueva.

La densidad es generosa: pocas cosas por pantalla, grandes y claras. La interfaz pone el escenario oscuro y las piezas ponen el color.

**Key Characteristics:**
- Fondo noche con tinte violeta; el color llega en bloques planos y saturados, nunca en degradados de marca.
- Un color de puesto por técnica, del brandboard.
- Títulos en KidDos (mano) y todo lo funcional en Montserrat.
- Formas muy redondeadas: tarjetas suaves y controles en pastilla.
- Reposo plano; al interactuar, salto con la extrusión rosa del logo.
- El cocodrilo como silueta de reserva y como firma.

## Colors

Cuatro neones de feria sobre una noche violácea, con crema como luz de bombillo para el texto.

### Primary
- **Amarillo Limón** (amarillo-limon): la acción. Botones principales, agregar al carrito, el filtro activo y la segunda línea del título del hero. Si algo es amarillo, se puede presionar o es lo más importante de la vista.

### Secondary
- **Violeta Vibrante** (violeta-vibrante): el color de la marca y del puesto de joyería. Barra de anuncios, ítem activo del panel, resplandores ambientales del hero y foco de los campos. Sobre él, el texto siempre va en blanco puro (contraste 5.2:1); el crema no alcanza.
- **Rosa Chicle** (rosa-chicle): el puesto de bisutería, la extrusión del logo hecha sombra al pasar el cursor, el contador del carrito y el color de la selección de texto.

### Tertiary
- **Cian Brillante** (cian-brillante): el puesto de tufting, los iconos de la franja de beneficios, el anillo de foco del teclado y las confirmaciones (mensaje enviado, suscripción lista).

### Neutral
- **Noche** (noche): el fondo de todo el sitio, el cielo de la plaza.
- **Noche de Puesto** (noche-puesto): superficies un paso arriba: tarjetas, formularios, la franja de beneficios y el cajón del carrito.
- **Noche de Toldo** (noche-toldo): un paso más: barras flotantes, filas resaltadas y el hover del menú del panel.
- **Línea Sombra** (linea-sombra): bordes de 1px, divisores y el contorno de los botones fantasma.
- **Crema Papel** (crema-papel): el texto principal, como papel kraft bajo un bombillo. Nunca blanco puro sobre noche.
- **Lavanda Gris** (lavanda-gris): texto secundario, metadatos y placeholders (sobre noche, por encima de 4.5:1).

### Named Rules
**The Puesto Rule.** Cada técnica tiene un solo color de puesto y lo usa en todas partes: tarjeta de colección, reserva de foto y punto en el panel. Una técnica nueva toma uno de los cuatro neones y no inventa un quinto.

**The Lemon Means Go Rule.** El amarillo limón se reserva para la acción. Un bloque amarillo decorativo solo es válido si no compite con un botón amarillo en la misma vista.

**The Night Is Never Gray Rule.** Los neutros llevan tinte violeta. No se usan grises puros ni negro #000.

## Typography

**Display Font:** KidDos (con Chewy y Montserrat de respaldo)
**Body Font:** Montserrat (con ui-sans-serif, system-ui)

**Character:** KidDos es la mano artesanal: trazo de marcador irregular, cálido, con letras del español agregadas a mano (á é í ó ú ñ ¿ ¡). Montserrat es la plaza ordenada: geométrica, legible y firme en mayúsculas espaciadas para etiquetas y botones.

### Hierarchy
- **Display** (KidDos 400, clamp(3.5rem, 9vw, 8.5rem), interlineado 0.85): solo el título del hero, en mayúsculas.
- **Headline** (KidDos 400, 3.75rem; 4.5–6rem en títulos de página, interlineado 0.9): títulos de sección y de página, nombres de colección y de producto en su ficha.
- **Title** (Montserrat 700, 1rem en escritorio y 14px en tarjetas de celular, en mayúsculas): nombres de producto en tarjetas y títulos de formularios del panel.
- **Body** (Montserrat 400, 0.875rem, interlineado 1.625): descripciones y texto corrido; artículos del blog a 1rem con medida máxima de 60ch.
- **Label** (Montserrat 700, 0.75rem, tracking 0.14em, mayúsculas): botones y etiquetas de formulario.
- **Label pequeño** (Montserrat 700, 11px, tracking 0.2em, mayúsculas): navegación, insignias, filtros y encabezados de columna. Es el piso: ningún texto funcional baja de 11px.
- **Numeral** (Montserrat 800, cifras tabulares, tracking -0.02em): cifras grandes del panel y códigos de pedido.

### Named Rules
**The Hand Voice Rule.** KidDos solo habla en títulos. Nunca va en botones, formularios, precios ni párrafos: la mano firma, no llena formularios.

**The Legible Numbers Rule.** Las cifras nunca van en KidDos: su "1" se confunde con la "l". Contadores, totales y códigos de pedido usan el estilo numeral.

**The No Kicker Rule.** No se ponen etiquetas pequeñas en mayúsculas encima de un título. El título se sostiene solo; fechas, conteos y categorías van debajo, como metadatos.

## Layout

Contenedor centrado de 88rem como máximo, con 16px de margen en celular y 32px desde 768px. Las secciones se separan con mucho aire (96–112px) y los elementos dentro de un grupo van apretados (8–16px): grupos compactos, separaciones generosas.

- **Hero:** dos columnas en escritorio (texto a la izquierda, logo flotando a la derecha con la palabra PLAZA gigante en contorno vertical detrás). En celular se apila con el texto primero.
- **Grillas de producto:** 2 columnas en celular y 4 desde 1024px, con separación de 12px en celular y 20px desde 768px.
- **Puestos (colecciones):** 3 tarjetas verticales en escritorio; en celular se apilan en formato apaisado (16:10) para no ocupar pantallas completas.
- **Panel:** grilla bento de 2 columnas, 4 desde 1280px, con filas de altura mínima de 9.5rem y mosaicos de 1×1, 2×1 y 2×2.
- **Puntos de quiebre:** 640, 768, 1024 y 1280px.

## Elevation & Depth

Sistema plano por capas tonales: la profundidad se construye subiendo de noche a noche de puesto y a noche de toldo, con bordes de línea sombra. En reposo no hay sombras. La profundidad aparece solo como respuesta a la interacción, y su forma es la extrusión del logo: una sombra rosa sólida desplazada, sin desenfoque.

### Shadow Vocabulary
- **Extrusión** (`box-shadow: 4px 4px 0 #ff51cc`, con translateY(-2px)): al pasar el cursor por los botones principales y violetas. Es el relieve rosa del logo de PLAZA.
- **Extrusión de WhatsApp** (`box-shadow: 4px 4px 0 #7b46f8`): el botón flotante de WhatsApp, siempre visible.
- **Resplandor ambiental** (blur de 100–120px en violeta, rosa y cian al 10–40%): solo en el fondo del hero, como luces de la plaza. Nunca detrás de tarjetas ni de texto.

### Named Rules
**The Extrusion Rule.** La única sombra dura es la del logo: rosa (o violeta en WhatsApp), desplazada 4px, sin desenfoque y solo en elementos presionables. No se usan sombras suaves genéricas en tarjetas.

## Shapes

Formas blandas y amigables, como toldos y fichas redondeadas. Los contenedores (tarjetas, paneles, banners) usan un radio de 24px. Los campos, miniaturas y filas usan 16px. Todo control (botones, filtros, insignias, contadores, botones de icono) es una pastilla o un círculo completo. Los bordes son de 1px en línea sombra, y los botones de icono son círculos de 40–44px.

La silueta firma es el cocodrilo: aparece como sticker negro (el PNG del logo con brightness(0)) sobre los bloques de color, ligeramente rotado (-6° a -12°), y se endereza al pasar el cursor.

## Components

### Buttons
Táctiles y saltones: pastillas que saltan al tocarlas.
- **Shape:** pastilla completa (9999px).
- **Primary:** fondo amarillo limón, texto noche, Montserrat 700 de 12px en mayúsculas con tracking 0.14em y padding de 12px × 24px. Lleva un icono de flecha de 16px cuando navega.
- **Hover / Focus:** sube 2px y aparece la extrusión rosa (200ms). Al enfocar con teclado, anillo cian de 2px separado 2–3px.
- **Violeta:** igual que el primario sobre violeta vibrante con texto blanco.
- **Ghost:** transparente, borde de línea sombra y texto crema; el borde pasa a crema al pasar el cursor. Se usa para acciones secundarias como "Ver todo".
- **Icon (agregar al carrito):** círculo amarillo de 44px con un + de trazo grueso. Al pasar el cursor gira 12° y aparece la extrusión rosa de 3px.

### Chips
- **Style:** pastilla con borde de línea sombra y texto crema en etiqueta de 11px en mayúsculas.
- **State:** el activo se rellena de amarillo limón con texto noche. Se usan como filtros de colección en la tienda y del panel.

### Cards / Containers
- **Corner Style:** 24px.
- **Background:** noche de puesto con borde de 1px en línea sombra; al pasar el cursor el borde se tiñe de violeta (60%) o rosa.
- **Shadow Strategy:** ninguna (ver The Extrusion Rule).
- **Internal Padding:** 24px por defecto, 32px en banners y 12–16px en tarjetas de producto.

### Product Card (signature)
Foto 4:5 arriba con la insignia en pastilla (noche con texto amarillo) en la esquina. Debajo van el nombre en mayúsculas (hasta 2 líneas, nunca recortado a mitad de palabra), la técnica en lavanda gris y el precio con cifras tabulares, más el botón circular amarillo de agregar. Al pasar el cursor, la foto hace zoom de 1.05 en 500ms y aparece una flecha crema en la esquina. Sin foto, se muestra el **letrero de puesto**: el nombre de la pieza en KidDos grande (tamaño relativo al contenedor) sobre el color de la técnica con grano, ligeramente inclinado como un letrero hecho a mano, y el cocodrilo pequeño como firma en una esquina inferior. Inclinación y esquina salen del nombre, así cada pieza conserva siempre su letrero y dos piezas vecinas no se ven iguales. Las miniaturas pequeñas (carrito, resumen) muestran solo el cocodrilo.

### Inputs / Fields
- **Style:** fondo noche de puesto, borde de 1px en línea sombra, radio de 16px, padding de 12px × 16px y texto de 14px. La etiqueta va arriba en mayúsculas lavanda de 12px.
- **Focus:** el borde pasa a violeta con un anillo violeta al 30% de 2px.
- **Error:** el mensaje va en rosa chicle bajo el formulario, o en un bloque rosa al 15% con texto rosa.

### Navigation
Etiquetas Montserrat de 11px en mayúsculas con tracking 0.2em, en crema al 80%. El hover y la página activa pasan a amarillo limón. La cabecera es transparente sobre el hero y se vuelve noche al 90% con desenfoque y borde inferior al hacer scroll. En celular hay un botón de menú circular amarillo de 44px y un menú con las páginas en KidDos grande. El carrito muestra su contador en una pastilla rosa.

### Puesto de colección (signature)
Bloque del color de la técnica, de 24px de radio, con grano y el cocodrilo en silueta. El nombre va en KidDos abajo a la izquierda y un círculo noche con flecha a la derecha, que gira 45° al pasar el cursor.

## Do's and Don'ts

### Do:
- **Do** poner el color en bloques planos y saturados sobre fondo noche, un color de puesto por técnica.
- **Do** usar amarillo limón para la acción principal de cada vista.
- **Do** escribir texto blanco puro (no crema) sobre violeta vibrante.
- **Do** mostrar el letrero de puesto (nombre en KidDos sobre el color de la técnica, cocodrilo como firma) cuando falta la foto de un producto; las colecciones conservan el cocodrilo grande.
- **Do** usar iconos de trazo lineal de una sola familia (Lucide, trazo 1.4–2.5).
- **Do** mantener el texto funcional en 11px o más, títulos balanceados y párrafos sin palabras huérfanas.
- **Do** respetar "reducir movimiento": la flotación del logo, el carrusel del anuncio y los saltos se apagan.

### Don't:
- **Don't** poner etiquetas pequeñas en mayúsculas encima de los títulos.
- **Don't** usar numeración decorativa (01 / 02 / 03) ni contadores falsos.
- **Don't** usar emoji ni caracteres (✦, +, →) en lugar de iconos.
- **Don't** usar degradados con los colores de marca ni texto con degradado; los resplandores borrosos solo van en el fondo del hero.
- **Don't** poner sombras suaves en tarjetas; la única sombra dura es la extrusión rosa al interactuar.
- **Don't** usar KidDos en botones, formularios, precios o párrafos.
- **Don't** inventar fotos, testimonios ni reseñas para llenar espacios.
