import type { Metadata } from "next";
import LeadForm from "../lib/lead-form";
import { EBOOK_NOMBRE, EBOOK_PRECIO, EBOOK_URL } from "../lib/oferta";
import { Barra, Checks, Pie, Pixel, Prueba } from "../lib/ofertas-ui";

// OFERTA 3 · EBOOK US$1. Promesa: tu primera campaña de Meta Ads sin quemar plata, hoy.
export const metadata: Metadata = {
  title: `${EBOOK_NOMBRE} por ${EBOOK_PRECIO} · Ramaruizmkt`,
  description: "La guía paso a paso para armar tu primera campaña de Meta Ads sin quemar plata.",
};

export default function GuiaPage() {
  return (
    <main className="ap">
      <Pixel />
      <Barra cta={`Quiero la guía · ${EBOOK_PRECIO}`} />

      <section className="ap-hero">
        <Prueba texto={EBOOK_NOMBRE} sub="por Rama Ruiz · +US$700K gestionados en Meta Ads" />
        <h1>
          Armá tu primera campaña de Meta Ads <em>sin quemar plata</em>, hoy mismo.
        </h1>
        <p className="ap-sub">
          La guía paso a paso que uso con mis clientes, resumida para que la apliques en una tarde. Por menos de lo que
          sale un café.
        </p>
        <a href="#accion" className="btn btn-primary ap-big">
          Quiero la guía por {EBOOK_PRECIO}
        </a>
      </section>

      <section className="ap-sec">
        <span className="eyebrow">Qué vas a aprender</span>
        <h2>Lo básico, bien hecho</h2>
        <Checks
          items={[
            "Los 10 chequeos que hago antes de poner un peso en anuncios",
            "Cómo armar una campaña simple: objetivo, público y presupuesto",
            "3 guiones de anuncio que podés grabar con el celular",
            "Cómo leer tus métricas y saber qué pausar y qué dejar andando",
            "El error que hace que la mayoría queme plata en la primera semana",
          ]}
        />
      </section>

      <section className="ap-sec">
        <span className="eyebrow">Para quién es</span>
        <h2>Para vos si nunca hiciste anuncios o los hiciste sin resultado</h2>
        <p className="ap-lead">
          Si vendés un curso, una mentoría o un servicio, y querés dejar de depender solo del orgánico, esta guía es tu
          primer paso.
        </p>
      </section>

      <section id="accion" className="ap-sec">
        <LeadForm
          oferta="ebook"
          titulo={`Dejame tus datos y te llevo al pago de ${EBOOK_PRECIO}`}
          boton={`Ir a pagar ${EBOOK_PRECIO}`}
          destino={EBOOK_URL}
          mensaje={`Hola Rama, soy {nombre} y quiero la ${EBOOK_NOMBRE}.`}
          yaTexto={`Ya tengo tus respuestas. Tu mejor primer paso es la ${EBOOK_NOMBRE}: lo básico para lanzar tu primera campaña sin quemar plata.`}
          yaBoton={`Quiero la guía por ${EBOOK_PRECIO}`}
        />
      </section>

      <Pie />
    </main>
  );
}
