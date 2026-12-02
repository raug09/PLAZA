import { CartDrawer } from "@/components/cart/cart-drawer";
import { CartProvider } from "@/components/cart/cart-context";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { getCategories, getSettings } from "@/lib/queries";
import { HideOn } from "@/components/layout/route-visibility";
import { WA_MESSAGES, waLink } from "@/lib/whatsapp";

export default async function ShopLayout({ children }: LayoutProps<"/">) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);

  return (
    <CartProvider>
      {settings.announcement && (
        <div className="overflow-hidden bg-violet py-2 text-[11px] font-bold tracking-[0.25em] text-white uppercase">
          <div className="flex w-max animate-marquee gap-12 whitespace-nowrap">
            {Array.from({ length: 8 }).map((_, i) => (
              <span key={i} aria-hidden={i > 0}>
                {settings.announcement}
                <span className="ml-12 inline-block size-1.5 rounded-full bg-yellow align-middle" />
              </span>
            ))}
          </div>
        </div>
      )}
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <Footer settings={settings} categories={categories} />
      <CartDrawer />
      <HideOn routes="focused">
        <a
          href={waLink(settings.whatsapp, WA_MESSAGES.hello)}
          target="_blank"
          rel="noreferrer"
          aria-label="Escríbenos por WhatsApp"
          data-impeccable-ignore="hard-offset-shadow"
          className="fixed right-4 bottom-4 z-30 grid size-12 md:size-14 place-items-center rounded-full bg-[#25D366] text-ink shadow-[4px_4px_0_var(--color-violet)] transition hover:-translate-y-1 md:right-6 md:bottom-6"
        >
          <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden>
            <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35ZM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.41 9.41 0 0 1-1.44-5.01c0-5.2 4.23-9.43 9.44-9.43a9.37 9.37 0 0 1 6.67 2.77 9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.24 9.43-9.44 9.43Zm8.03-17.46A11.27 11.27 0 0 0 12.05.72C5.8.72.7 5.8.7 12.07c0 2 .52 3.95 1.52 5.67L.6 23.6l6-1.57a11.33 11.33 0 0 0 5.43 1.38h.01c6.26 0 11.35-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.02Z" />
          </svg>
        </a>
      </HideOn>
    </CartProvider>
  );
}
