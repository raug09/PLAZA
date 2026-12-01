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
