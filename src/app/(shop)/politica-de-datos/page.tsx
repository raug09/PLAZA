import type { Metadata } from "next";
import { POLICY_VERSION, privacyContact } from "@/lib/legal";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Política de tratamiento de datos",
  description: "Cómo PLAZA recolecta, usa y protege tus datos personales, y cómo ejercer tus derechos.",
};

const versionDate = new Date(`${POLICY_VERSION}T12:00:00`).toLocaleDateString("es-CO", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default async function PrivacyPolicyPage() {
  const s = await getSettings();
  const contact = privacyContact(s);
  const responsible = [
    s.legalName && `${s.legalName}, persona natural`,
    s.legalId && `identificada con ${s.legalId}`,
    "quien opera la marca PLAZA",
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <article className="container-plaza max-w-3xl pt-10">
      <h1 className="font-display text-[clamp(2.25rem,8vw,4.5rem)] leading-[0.95]">Política de tratamiento de datos personales</h1>
      <p className="mt-6 text-sm text-muted">
        Versión {POLICY_VERSION} · Vigente desde el {versionDate}. Elaborada conforme a la Ley 1581 de 2012 y el
        Decreto 1377 de 2013 (compilado en el Decreto 1074 de 2015).
      </p>

      <div className="mt-10 max-w-[38rem] space-y-10 text-base leading-relaxed text-cream/85 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-cream [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">
        <section>
          <h2>1. Responsable del tratamiento</h2>
          <p>
            El responsable de tus datos es {responsible}. Domicilio: {s.location}, Colombia
            {s.legalAddress && <>. Dirección: {s.legalAddress}</>}. Correo: {contact}. WhatsApp: +{s.whatsapp}.
          </p>
        </section>

        <section>
          <h2>2. Qué datos recolectamos y para qué</h2>
          <ul>
            <li>
              <strong>Pedidos:</strong> nombre, celular, ciudad, dirección y notas. Los usamos para registrar tu pedido,
              confirmarlo contigo por WhatsApp, coordinar el pago y el envío, y atender garantías.
            </li>
            <li>
              <strong>Formulario de contacto:</strong> nombre, medio de contacto y mensaje, para responderte.
            </li>
            <li>
              <strong>Boletín:</strong> tu correo electrónico y el registro de tu autorización (fecha y versión de esta
              política), para enviarte lanzamientos, piezas únicas, talleres y novedades de PLAZA. Solo te escribimos
              después de que confirmas tu suscripción desde tu correo.
            </li>
          </ul>
          <p className="mt-3">
            No pedimos datos sensibles ni datos de niñas, niños o adolescentes. El carrito de compras se guarda solo
            en tu navegador y no lo recibimos hasta que envías el pedido. El sitio no usa cookies de publicidad ni de
            analítica.
          </p>
        </section>

        <section>
          <h2>3. Cómo tratamos tus datos</h2>
          <p>
            Guardamos tus datos en el servidor donde funciona este sitio y solo accede a ellos quien administra PLAZA.
            Para prestar el servicio nos apoyamos en terceros que actúan como encargados, algunos ubicados fuera de
            Colombia:
          </p>
          <ul className="mt-3">
            <li>
              <strong>Resend</strong> (Estados Unidos), para enviar los correos del boletín.
            </li>
            <li>
              <strong>WhatsApp</strong> (Meta), cuando nos escribes o envías tu pedido por ese canal; ese tratamiento
              se rige también por las políticas de WhatsApp.
            </li>
            <li>El proveedor de alojamiento del sitio web.</li>
          </ul>
          <p className="mt-3">
            No vendemos ni compartimos tus datos con terceros para fines distintos a los de esta política. Conservamos
            los datos de pedidos el tiempo necesario para gestionarlos y cumplir obligaciones legales; los del
            boletín, hasta que te des de baja; y los mensajes de contacto, hasta resolver tu solicitud.
          </p>
        </section>

        <section>
          <h2>4. Tus derechos</h2>
          <p>Como titular de tus datos tienes derecho a:</p>
          <ul className="mt-3">
            <li>Conocer, actualizar y rectificar tus datos.</li>
            <li>Pedir prueba de la autorización que nos diste.</li>
            <li>Saber, si lo pides, qué uso le hemos dado a tus datos.</li>
            <li>Revocar tu autorización y pedir que eliminemos tus datos, salvo que debamos conservarlos por ley.</li>
            <li>Acceder gratis a tus datos.</li>
            <li>
              Presentar quejas ante la Superintendencia de Industria y Comercio (SIC), después de haber hecho tu
              consulta o reclamo ante nosotros.
            </li>
          </ul>
          <p className="mt-3">
            Para dejar de recibir el boletín no necesitas escribirnos: cada correo trae un enlace de{" "}
            <strong>darte de baja</strong>.
          </p>
        </section>

        <section>
          <h2>5. Cómo hacer consultas y reclamos</h2>
          <p>
            Escríbenos a <strong>{contact}</strong> o por WhatsApp, indicando tu nombre, tu solicitud y un medio para
            responderte.
          </p>
          <ul className="mt-3">
            <li>
              <strong>Consultas</strong> (qué datos tenemos y cómo los usamos): respondemos en máximo 10 días hábiles,
              prorrogables por 5 días hábiles más si te avisamos el motivo.
            </li>
            <li>
              <strong>Reclamos</strong> (corregir, actualizar, suprimir o revocar): respondemos en máximo 15 días
              hábiles, prorrogables por 8 días hábiles más si te avisamos el motivo. Si al reclamo le falta
              información, te la pedimos dentro de los 5 días siguientes; si no la recibimos en 2 meses, entenderemos
              que desististe.
            </li>
          </ul>
        </section>

        <section>
          <h2>6. Autorización y cambios a esta política</h2>
          <p>
            Al suscribirte al boletín marcas una casilla de autorización y confirmas desde tu correo; al enviar un
            pedido o un mensaje, nos entregas tus datos para atender esa solicitud. Si cambiamos esta política de
            forma importante, lo publicaremos aquí con una nueva versión y fecha, y te pediremos una nueva
            autorización cuando la ley lo exija.
          </p>
        </section>
      </div>
    </article>
  );
}
