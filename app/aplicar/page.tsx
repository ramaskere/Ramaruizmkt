import type { Metadata } from "next";
import Quiz from "./quiz";
import { Barra, Lista, Pie, Pixel, Prueba, QuienSoy, Video } from "../lib/ofertas-ui";

// OFERTA 1 · SERVICIO. Promesa: llamadas con personas listas para comprar, sin escribir un anuncio.
export const metadata: Metadata = {
  title: "Llamadas con personas listas para comprar tu curso o mentoría · Ramaruizmkt",
  description:
    "Escribimos los guiones, creamos tus anuncios, armamos tu página y tu agenda. A tu calendario llegan llamadas de personas que ya quieren comprar.",
};

// Video (VSL) del servicio: ruta en /public, ej. "/videos/vsl-servicio.mp4". Vacío = no se muestra.
const VIDEO = "";

export default function AplicarPage() {
  return (
    <main className="ap">
      <Pixel />
      <Barra cta="Aplicar" />

      <section className="ap-hero">
        <Prueba texto="+US$500K gestionados en Meta Ads" sub="para infoproductores de Latam" />
        <h1>
          Te llenamos la agenda de <em>llamadas con personas listas para comprar</em> tu curso o mentoría, sin que
          escribas un solo anuncio.
        </h1>
        <p className="ap-sub">
          Nosotros hacemos los guiones, los anuncios, la página y la agenda. Vos atendés las llamadas.
        </p>
        <Video src={VIDEO} />
        <a href="#accion" className="btn btn-primary ap-big">
          Ver si califico
        </a>
      </section>

      <section className="ap-sec">
        <h2>Cómo funciona</h2>
        <Lista
          items={[
            { t: "Creamos y lanzamos tus anuncios", d: "Investigamos a tu competencia, escribimos los guiones, armamos cada video y lanzamos la campaña." },
            { t: "Filtramos a los interesados", d: "Llegan a una página que armamos para vos y responden preguntas que descartan a quien no puede comprar." },
            { t: "Recibís llamadas en tu agenda", d: "Los que califican eligen horario. Si en el mes no te llegan llamadas calificadas, ese mes no lo pagás." },
          ]}
        />
      </section>

      <section id="accion" className="ap-sec">
        <Quiz />
      </section>

      <QuienSoy />

      <Pie />
    </main>
  );
}
