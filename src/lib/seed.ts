import type { Database } from "./types";

const now = "2026-12-01T12:00:00.000Z";

/**
 * Datos de ejemplo. Se copian a data/db.json la primera vez que arranca el
 * sitio. Después todo se edita desde el panel /admin.
 */
export const seed: Database = {
  orderSeq: 0,
  settings: {
    whatsapp: "573044484215",
    instagram: "https://www.instagram.com/somos.plaza",
    tiktok: "https://www.tiktok.com/@somos.plaza",
    email: "hola@plaza.co",
    location: "Guarne, Antioquia",
    heroTitle: "Hecho a mano. Hecho con alma.",
    heroSubtitle:
      "PLAZA es una marca artesanal de Guarne, Antioquia. Joyería, bisutería y tufting hechos pieza por pieza, con colores que no piden permiso.",
    shippingNote:
      "Enviamos a toda Colombia. El valor del envío se calcula según tu ciudad y te lo confirmamos por WhatsApp.",
    announcement: "Envíos a toda Colombia · Piezas únicas hechas a mano en Guarne",
  },
  categories: [
    {
      id: "cat-joyeria",
      slug: "joyeria",
      name: "Joyería",
      description: "Piezas en plata y materiales nobles, hechas para durar y para contar algo.",
      accent: "violet",
      order: 1,
    },
    {
      id: "cat-bisuteria",
      slug: "bisuteria",
      name: "Bisutería",
      description: "Mostacilla, piedras, colores y mucho juego. Accesorios para todos los días.",
      accent: "pink",
      order: 2,
    },
    {
      id: "cat-tufting",
      slug: "tufting",
      name: "Tufting",
      description: "Tapetes, espejos y decoración en lana, hechos con pistola de tufting.",
      accent: "cyan",
      order: 3,
    },
  ],
  products: [
    p("anillo-luna-plata", "Anillo Luna", "cat-joyeria", 85000, {
      short: "Anillo en plata 950 con media luna martillada.",
      materials: "Plata 950",
      badge: "Nuevo",
      featured: true,
      stock: 4,
    }),
    p("aretes-gota-cian", "Aretes Gota", "cat-joyeria", 65000, {
      short: "Aretes en plata con gota de resina color cian.",
      materials: "Plata 950, resina",
      stock: 6,
    }),
    p("collar-cocodrilo", "Collar Cocodrilo", "cat-joyeria", 120000, {
      short: "El cocodrilo de PLAZA en dije de plata. Edición limitada.",
      materials: "Plata 950, cadena rolo",
      badge: "Edición limitada",
      featured: true,
      stock: 3,
    }),
    p("pulsera-chicle", "Pulsera Chicle", "cat-bisuteria", 28000, {
      short: "Pulsera en mostacilla rosa chicle y violeta.",
      materials: "Mostacilla checa, hilo elástico",
      featured: true,
      stock: 12,
    }),
    p("collar-limon", "Collar Limón", "cat-bisuteria", 35000, {
      short: "Collar de cuentas amarillo limón con broche dorado.",
      materials: "Cuentas de vidrio, broche en baño de oro",
      stock: 8,
    }),
    p("aretes-confeti", "Aretes Confeti", "cat-bisuteria", 32000, {
      short: "Aretes largos en mostacilla multicolor. Livianos y ruidosos.",
      materials: "Mostacilla, gancho hipoalergénico",
      badge: "Favorito",
      stock: 10,
    }),
    p("set-tobilleras", "Set de Tobilleras", "cat-bisuteria", 30000, {
      short: "Tres tobilleras combinables en los colores de PLAZA.",
      materials: "Mostacilla, hilo encerado",
      stock: 7,
    }),
    p("tapete-cocodrilo", "Tapete Cocodrilo", "cat-tufting", 180000, {
      short: "Tapete en lana con el cocodrilo de PLAZA. 60 × 40 cm.",
      materials: "Lana acrílica, base antideslizante",
      badge: "Hecho a pedido",
      featured: true,
      stock: null,
    }),
    p("espejo-ola", "Espejo Ola", "cat-tufting", 140000, {
      short: "Espejo con marco ondulado en tufting violeta y rosa.",
      materials: "Lana, espejo de 30 cm",
      badge: "Hecho a pedido",
      stock: null,
    }),
    p("posavasos-plaza", "Posavasos x4", "cat-tufting", 60000, {
      short: "Cuatro posavasos en tufting, uno de cada color de la marca.",
      materials: "Lana acrílica",
      stock: 5,
    }),
  ],
  orders: [],
  posts: [
    {
      id: "post-1",
      slug: "que-es-el-tufting",
      title: "¿Qué es el tufting y por qué nos enamoró?",
      excerpt: "Una pistola, un bastidor y mucha lana. Así nacen los tapetes de PLAZA.",
      content:
        "El tufting es una técnica textil en la que se insertan hilos de lana sobre una tela tensada usando una pistola especial. El resultado es una superficie suave y llena de textura.\n\nEn PLAZA empezamos con piezas pequeñas: posavasos y espejos. Hoy hacemos tapetes por encargo con tus diseños.\n\nCada pieza toma entre uno y tres días: dibujo, tufting, recorte, pegado de la base y acabados.",
      published: true,
      createdAt: now,
    },
    {
      id: "post-2",
      slug: "cuidado-de-tu-plata",
      title: "Cómo cuidar tus joyas en plata",
      excerpt: "Tips sencillos para que tu plata se mantenga brillante por años.",
      content:
        "Guarda cada pieza por separado, en una bolsita o caja cerrada. El aire y la humedad oscurecen la plata.\n\nQuítatelas para bañarte, ir a la piscina o hacer ejercicio. Los perfumes y cremas también la manchan.\n\nPara limpiarlas usa un paño de microfibra. Si se oscurecen, escríbenos: te contamos cómo devolverles el brillo.",
      published: true,
      createdAt: now,
    },
  ],
  faqs: [
    {
      id: "faq-1",
      question: "¿Cómo hago un pedido?",
      answer:
        "Agrega los productos al carrito, llena tus datos y presiona \"Enviar pedido por WhatsApp\". Te llegará el resumen a nuestro chat y desde ahí confirmamos disponibilidad, envío y pago.",
      order: 1,
    },
    {
      id: "faq-2",
      question: "¿Hacen envíos a toda Colombia?",
      answer:
        "Sí. Enviamos desde Guarne, Antioquia, a cualquier ciudad del país. El valor depende del destino y te lo confirmamos antes de pagar.",
      order: 2,
    },
    {
      id: "faq-3",
      question: "¿Qué medios de pago aceptan?",
      answer:
        "Nequi, transferencia bancaria y efectivo contraentrega. Te enviamos los datos por WhatsApp al confirmar tu pedido.",
      order: 3,
    },
    {
      id: "faq-4",
      question: "¿Cuánto tarda un producto hecho a pedido?",
      answer:
        "Las piezas de tufting hechas a pedido tardan entre 5 y 10 días hábiles, más el tiempo de envío.",
      order: 4,
    },
    {
      id: "faq-5",
      question: "¿Puedo pedir un diseño personalizado?",
      answer: "¡Claro! Escríbenos por WhatsApp o desde la página de contacto con tu idea y te cotizamos.",
      order: 5,
    },
  ],
  messages: [],
  subscribers: [],
};

function p(
  slug: string,
  name: string,
  categoryId: string,
  price: number,
  o: {
    short: string;
    materials: string;
    badge?: string;
    featured?: boolean;
    stock: number | null;
  },
) {
  return {
    id: `prd-${slug}`,
    slug,
    name,
    categoryId,
    price,
    shortDescription: o.short,
    description: `${o.short}\n\nPieza hecha a mano en nuestro taller de Guarne, Antioquia. Cada una puede tener pequeñas variaciones: es parte de su encanto.`,
    materials: o.materials,
    images: [],
    stock: o.stock,
    badge: o.badge,
    featured: o.featured ?? false,
    published: true,
    createdAt: now,
    updatedAt: now,
  };
}
