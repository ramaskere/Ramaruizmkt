import type { Metadata } from "next";
import Quiz from "./quiz";
import { Barra, CasoTino, Lista, Pie, Pixel, Prueba, Video } from "../lib/ofertas-ui";

// OFERTA 1 · SERVICIO. Promesa: llamadas con personas listas para comprar, sin escribir un anuncio.
export const metadata: Metadata = {
  title: "Llamadas con personas listas para comprar tu curso o mentoría · Ramaruizmkt",
  description:
    "Escribimos los guiones, creamos tus anuncios, armamos tu página y tu agenda. A tu calendario llegan llamadas de personas que ya quieren comprar.",
};

// Video (VSL) del servicio: ruta en /public, ej. "/videos/vsl-servicio.mp4". Vacío = no se muestra.
const VIDEO = "";

// Resultados reales de clientes: { invirtio, vendio, img? }. Solo números comprobables.
const RESULTADOS: { invirtio: string; vendio: string; img?: string }[] = [];

export default function AplicarPage() {
  return (
    <main className="ap">
      <Pixel />
      <Barra cta="Aplicar" />

      <section className="ap-hero">
        <Prueba texto="+US$700K gestionados en Meta Ads" sub="para infoproductores de Latam" />
        <h1>
          Te llenamos la agenda de <em>llamadas con personas listas para comprar</em> tu curso o mentoría, sin que
          escribas un solo anuncio.
        </h1>
        <p className="ap-sub">
          Escribimos los guiones, creamos y editamos tus anuncios, armamos tu página y tu agenda. A tu calendario llegan
          personas que ya quieren comprar.
        </p>
        <Video src={VIDEO} />
        <a href="#accion" className="btn btn-primary ap-big">
          Ver si califico
        </a>
      </section>

      <section id="accion" className="ap-sec">
        <Quiz />
      </section>

      <section className="ap-sec">
        <span className="eyebrow">El proceso</span>
        <h2>Cómo funciona el servicio</h2>
        <p className="ap-lead">
          Desde el guion hasta la llamada agendada, nos encargamos de todo el camino para que te lleguen personas
          listas para comprar.
        </p>
        <Lista
          items={[
            { t: "Creamos y lanzamos tus anuncios", d: "Investigamos a tu competencia, escribimos los guiones, armamos cada video y lanzamos tu campaña." },
            { t: "Te llegan leads calificados", d: "Cada persona cae en una página que armamos para vos y responde preguntas que filtran a quien no puede comprar." },
            { t: "Recibís llamadas y ventas", d: "Los que califican agendan en tu calendario. Cada semana ves cuánto invertiste, cuántas llamadas entraron y cuánto vendiste." },
          ]}
        />
      </section>

      <section className="ap-sec">
        <span className="eyebrow">Resultados</span>
        <h2>Lo que pasa cuando los anuncios están bien hechos</h2>
        <CasoTino />
        {RESULTADOS.length > 0 && (
          <div className="ap-results">
            {RESULTADOS.map((r, i) => (
              <figure key={i}>
                {r.img && <img src={r.img} alt="" />}
                <figcaption>
                  Invirtió <b>{r.invirtio}</b> en anuncios y vendió <b>{r.vendio}</b>.
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      <section className="ap-sec ap-guarantee">
        <h2>Si no te llegan llamadas calificadas, ese mes no lo pagás.</h2>
        <p>Trabajamos a resultado. Si en el mes no entran llamadas de personas calificadas desde los anuncios, no cobramos ese mes.</p>
        <a href="#accion" className="btn btn-primary ap-big">
          Ver si califico
        </a>
      </section>

      <Pie />
    </main>
  );
}
