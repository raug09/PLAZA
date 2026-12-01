# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Personas en Colombia que compran piezas hechas a mano, en cuatro situaciones confirmadas:

- **Para sí mismas:** buscan accesorios con color y personalidad para el día a día (joyería, bisutería).
- **Para regalar:** quieren un regalo hecho a mano, distinto a lo industrial.
- **Para su casa:** buscan decoración textil (tapetes, espejos y posavasos de tufting).
- **Personalizados:** llegan con una idea propia (persona o marca) para que PLAZA la haga a la medida.

Cierran la compra conversando por WhatsApp. *(Sin confirmar: que la mayoría compra desde el celular.)*

El segundo usuario es quien administra PLAZA: maneja sin ayuda el catálogo, los pedidos, el blog y los textos desde el panel `/admin`, sin conocimientos de programación.

## Product Purpose

PLAZA es el sitio de una marca artesanal propia de Guarne, Antioquia. Muestra el catálogo, deja armar un carrito y convierte ese carrito en una conversación de WhatsApp con el pedido listo. El cierre (disponibilidad, envío y pago) ocurre en el chat.

Éxito: que una visita llegue a WhatsApp con un pedido completo, y que quien administra la marca pueda mantener el catálogo y los pedidos al día sin ayuda técnica.

## Positioning

Una sola marca que explora muchas técnicas artesanales. PLAZA no es "la tienda de un oficio": hoy hace joyería, bisutería y tufting, y va sumando técnicas a medida que las aprende. Esa exploración es la esencia de la marca ("Esencia artesanal"); el catálogo crece por colecciones, una por técnica.

## Operating Context

- **Origen:** taller en Guarne, Antioquia. Envíos nacionales a toda Colombia; el valor del envío se calcula por ciudad y se confirma por WhatsApp.
- **Pedido:** carrito → formulario (nombre, celular, ciudad, dirección, notas) → pedido registrado con código `PLZ-0001` → WhatsApp con el resumen.
- **Pagos (confirmados):** Nequi, transferencia bancaria y efectivo / contraentrega. No hay pago en línea.
- **Contacto:** WhatsApp +57 304 448 4215 · Instagram y TikTok @somos.plaza.
- **Productos hechos a pedido** (sobre todo tufting): sin stock fijo.
- **Tiempos de elaboración:** varían mucho según la técnica y el producto, así que **no se publican en el sitio**; se confirman por WhatsApp en cada pedido.
- **Idioma:** solo español (Colombia), precios en COP sin decimales.

## Capabilities and Constraints

- Catálogo público: inicio, tienda con filtros y búsqueda, ficha de producto, colecciones, blog, preguntas frecuentes, contacto, carrito.
- No hay página de "historia del artesano": se excluyó expresamente.
- Panel `/admin` tipo bento (pedido expreso) con pedidos y sus estados, productos con fotos, colecciones (técnicas), blog, preguntas, mensajes, suscriptores y ajustes.
- Confirmar un pedido descuenta stock; cancelarlo lo devuelve.
- Stack: Next.js 16 + Tailwind 4; datos en `data/db.json` y fotos en `data/uploads/` (requiere servidor con disco persistente).
- **Sin decidir:** dónde se despliega y el dominio.

## Brand Commitments

- Nombre **PLAZA**, lema **"Esencia artesanal"**, mascota: el cocodrilo.
- Brandboard en `docs/brandboard-plaza.pdf` (logo, paleta, tipografías KidDos y Montserrat). Es vinculante.
- Logo extraído en `public/brand/` (logo completo, cocodrilo, palabra PLAZA).
- KidDos no trae letras del español; la versión en `public/fonts/KidDos.ttf` las agrega (`scripts/kiddos-acentos.py`, original en `docs/fonts/`).
- Voz *(propuesta en los textos actuales, sin confirmar)*: cercana, en español colombiano, tuteo, con humor ligero.

## Evidence on Hand

- Productos de ejemplo cargados al iniciar: 10 piezas, 3 colecciones, 2 entradas de blog y 5 preguntas frecuentes, en `src/lib/seed.ts`. Son de demostración y se reemplazarán con sus piezas reales.
- **Fotos de producto:** aún no hay. Existen en el Instagram @somos.plaza, pero no se han traído al sitio. Mientras tanto se muestra el cocodrilo sobre color.
- **No existen:** testimonios, reseñas, cifras de ventas, prensa ni alianzas. No se deben inventar.

## Product Principles

1. **WhatsApp es la caja registradora.** Todo el recorrido termina en una conversación con el pedido completo; nada debe interponerse ni duplicar ese cierre.
2. **El catálogo crece por técnicas.** Cada técnica nueva entra como colección sin rediseñar el sitio.
3. **Se mantiene sin ayuda técnica.** Cualquier contenido que cambie con el tiempo se edita desde el panel, no en el código.
4. **Hecho a mano se nota.** Las piezas únicas, hechas a pedido o con variaciones se presentan como tales, sin prometer uniformidad industrial.
5. **Pensado para el celular.** El cierre ocurre en WhatsApp, que vive en el teléfono; el sitio debe funcionar igual de bien ahí.

## Accessibility & Inclusion

Sin requisito específico confirmado. Base de trabajo: WCAG 2.2 AA (contraste, foco visible, movimiento reducido y textos funcionales de mínimo 11px).
