export type Accent = "violet" | "cyan" | "pink" | "yellow";

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  accent: Accent;
  image?: string;
  order: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  price: number; // COP, sin decimales
  compareAtPrice?: number;
  shortDescription: string;
  description: string;
  materials: string;
  images: string[];
  /** null = hecho a pedido / sin control de stock */
  stock: number | null;
  badge?: string;
  featured: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
}

export const ORDER_STATUSES = [
  "nuevo",
  "confirmado",
  "en-produccion",
  "enviado",
  "entregado",
  "cancelado",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface Order {
  id: string;
  code: string;
  /** Identificador del intento de compra en el navegador (evita duplicados). */
  requestId?: string;
  items: OrderItem[];
  subtotal: number;
  customer: {
    name: string;
    phone: string;
    city: string;
    address: string;
    notes: string;
  };
  status: OrderStatus;
  createdAt: string;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string; // párrafos separados por línea en blanco
  cover?: string;
  published: boolean;
  createdAt: string;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  order: number;
}

export interface Message {
  id: string;
  name: string;
  contact: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export type SubscriberStatus = "pendiente" | "confirmado" | "baja";

export interface Subscriber {
  id: string;
  email: string;
  status: SubscriberStatus;
  /** Prueba de la autorización (Ley 1581 de 2012). */
  consent: {
    at: string;
    policyVersion: string;
    source: string;
  };
  confirmationSentAt?: string;
  confirmedAt?: string;
  unsubscribedAt?: string;
  createdAt: string;
}

export interface Campaign {
  id: string;
  subject: string;
  preheader: string;
  body: string; // párrafos separados por línea en blanco
  status: "borrador" | "enviado";
  sentAt?: string;
  recipients?: number;
  failed?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  whatsapp: string; // solo dígitos con indicativo, ej: 573001234567
  instagram: string;
  tiktok: string;
  email: string;
  location: string;
  heroTitle: string;
  heroSubtitle: string;
  shippingNote: string;
  announcement: string;
  /** Responsable del tratamiento de datos (Ley 1581 de 2012). */
  legalName: string;
  legalId: string;
  legalAddress: string;
  privacyEmail: string;
}

export interface Database {
  settings: Settings;
  categories: Category[];
  products: Product[];
  orders: Order[];
  posts: Post[];
  faqs: Faq[];
  messages: Message[];
  subscribers: Subscriber[];
  campaigns: Campaign[];
  orderSeq: number;
}
