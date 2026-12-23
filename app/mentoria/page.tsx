import type { Metadata } from "next";
import Encuesta from "./encuesta";
import { Barra, Lista, Pie, Pixel, Prueba, QuienSoy, Video } from "../lib/ofertas-ui";

// OFERTA 2 · ASESORÍA GRATIS. Promesa: en 30 minutos sabés qué frena tus ventas y te vas con un plan.
export const metadata: Metadata = {
  title: "Asesoría gratis 1 a 1: qué está frenando tus ventas y cómo arreglarlo · Ramaruizmkt",
  description:
    "30 minutos 1 a 1 con Rama Ruiz. Traés tus dudas de anuncios, contenido y ventas, miramos tu caso y te vas con los pasos a seguir.",
};

// Video de la asesoría: ruta en /public. Vacío = no se muestra.
const VIDEO = "";

export default function AsesoriaPage() {
  return (
    <main className="ap">
      <Pixel />
      <Barra cta="Agendar gratis" />

      <section className="ap-hero">
        <Prueba texto="Asesoría 1 a 1 con Rama Ruiz" sub="+US$500K gestionados en Meta Ads" />
        <h1>
          En 30 minutos te digo <em>qué está frenando tus ventas</em> y te vas con un plan para arreglarlo.
        </h1>
        <p className="ap-sub">
          Asesoría gratis, 1 a 1 conmigo. Traé tus dudas, miramos tu negocio y ordenamos qué hacer primero.
        </p>
        <Video src={VIDEO} />
        <a href="#accion" className="btn btn-primary ap-big">
          Quiero mi asesoría gratis
        </a>
      </section>

      <section className="ap-sec">
        <h2>Cómo van a ser los 30 minutos</h2>
        <Lista
          items={[
            { t: "Me contás dónde estás", d: "Qué vendés, cómo te llegan hoy los clientes y qué te está trabando." },
            { t: "Encontramos el freno", d: "Miramos tu perfil, tu oferta y tus anuncios, si tenés, y respondo todas tus preguntas." },
            { t: "Te vas con tu plan", d: "Qué hacer primero, qué después y qué dejar de hacer." },
          ]}
        />
      </section>

      <section id="accion" className="ap-sec">
        <Encuesta />
      </section>

      <QuienSoy />

      <Pie />
    </main>
  );
}
