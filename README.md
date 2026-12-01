# PLAZA · Esencia artesanal

Sitio web de PLAZA, una marca artesanal de Guarne, Antioquia: joyería, bisutería y tufting.
Es un catálogo con carrito: el pedido se envía por **WhatsApp**. Incluye un **panel de administración** con tablero tipo bento.

## Tecnología

- [Next.js 16](https://nextjs.org) (App Router, Server Actions) + React 19 + TypeScript
- Tailwind CSS 4, con los colores y las tipografías del brandboard (`docs/brandboard-plaza.pdf`)
- Los datos se guardan en un archivo JSON (`data/db.json`) y las fotos en `data/uploads/`. No hace falta una base de datos externa.

## Ejecutarlo en tu computador

```bash
npm install
npm run dev
```

- Tienda: http://localhost:3000
- Panel: http://localhost:3000/admin. En desarrollo la contraseña es `plaza-dev`.

La primera vez que arranca, el sitio crea `data/db.json` con productos de ejemplo. Para volver a empezar desde cero, borra la carpeta `data/`.

## Variables de entorno

Copia `.env.example` a `.env.local` y ajusta los valores:

| Variable | Para qué sirve |
| --- | --- |
| `ADMIN_PASSWORD` | Contraseña del panel. **Obligatoria en producción**: sin ella el panel queda desactivado. |
| `SESSION_SECRET` | Cadena larga y aleatoria para firmar la sesión del panel. |
| `PLAZA_DATA_DIR` | Carpeta de datos y fotos. Por defecto es `./data`. |
| `NEXT_PUBLIC_SITE_URL` | URL pública del sitio, usada al compartir en redes. |

## Páginas

| Ruta | Contenido |
| --- | --- |
| `/` | Inicio: hero, beneficios, técnicas, favoritos, banner de personalizados y blog |
| `/tienda` | Catálogo con filtros por colección, búsqueda y orden |
| `/tienda/[producto]` | Ficha de producto |
| `/colecciones` | Las técnicas (colecciones) |
| `/carrito` | Datos del cliente y envío del pedido a WhatsApp |
| `/blog`, `/preguntas-frecuentes`, `/contacto` | Contenido editable desde el panel |
| `/admin` | Panel: tablero, pedidos, productos, colecciones, blog, preguntas, mensajes y ajustes |

## Cómo funciona un pedido

1. El cliente arma su carrito, que se guarda en su navegador.
2. En `/carrito` llena nombre, celular y ciudad.
3. El pedido queda registrado en el panel con un código (`PLZ-0001`). Los precios siempre se toman del servidor.
4. Se abre WhatsApp con el resumen del pedido, listo para enviar al número configurado en **Panel → Ajustes**.
5. Desde **Panel → Pedidos** cambias el estado. Al **confirmar** un pedido se descuenta el stock, y si lo cancelas se devuelve.

## Boletín por correo

Las personas se suscriben desde el pie de página y el envío se hace desde **Panel → Boletín**.

- **Autorización (Ley 1581 de 2012):** la casilla de autorización es obligatoria y no viene marcada. Cada suscriptor guarda la fecha, la versión de la política (`POLICY_VERSION` en `src/lib/legal.ts`) y el origen. Es la prueba de autorización y se puede exportar en CSV.
- **Doble confirmación:** nadie recibe boletines hasta que confirma desde el enlace del correo. Los enlaces piden un clic para que los filtros antispam no confirmen solos.
- **Baja:** cada boletín trae un enlace de baja y los encabezados `List-Unsubscribe` y `List-Unsubscribe-Post` (RFC 8058), para el botón "Cancelar suscripción" de Gmail y Outlook.
- **Supresión:** desde el panel se eliminan todos los datos de una persona que lo pida.
- **Política de datos:** está en `/politica-de-datos` y toma los datos del responsable de **Panel → Ajustes → Datos legales**.

Configuración (ver `.env.example`):

| Variable | Para qué sirve |
| --- | --- |
| `RESEND_API_KEY` | Clave de [Resend](https://resend.com) con permiso de envío. |
| `EMAIL_FROM` | Remitente con un dominio verificado en Resend, ej. `PLAZA <hola@tudominio.com>`. |
| `NEWSLETTER_SECRET` | Firma los enlaces de confirmación y de baja. No lo cambies después de publicar. |
| `EMAIL_TRANSPORT=console` | Opcional: muestra los correos en la consola en lugar de enviarlos (pruebas). |

Sin `RESEND_API_KEY`, en desarrollo los correos se muestran en la consola. En producción la suscripción avisa que no se pudo enviar la confirmación.

## Marca

- **Tipografía KidDos**: el archivo original no trae tildes, ñ ni ¿¡. `public/fonts/KidDos.ttf` es una versión con esas letras agregadas, construidas con el script `scripts/kiddos-acentos.py`. El archivo original está en `docs/fonts/`.
- **Número de WhatsApp y redes**: se configuran en el panel, en **Ajustes**.

## Despliegue

Como los datos van en archivos, el sitio necesita un servidor Node con **disco persistente**, por ejemplo un VPS, Railway o Render con disco montado en `PLAZA_DATA_DIR`:

```bash
npm run build
ADMIN_PASSWORD=... SESSION_SECRET=... npm start
```

Si prefieres **Vercel** (serverless, sin disco), hay que cambiar `src/lib/db.ts` y `src/lib/uploads.ts` por una base de datos y un almacenamiento de archivos, por ejemplo Supabase. El resto del código no cambia.
