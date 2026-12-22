import type { Metadata } from "next";
import LeadForm from "../lib/lead-form";
import { Barra, CasoTino, Checks, Lista, Pie, Pixel, Preguntas, Prueba, Video } from "../lib/ofertas-ui";

// OFERTA 2 · ASESORÍA GRATIS. Promesa: traés tus dudas y salís con un plan listo para ejecutar.
export const metadata: Metadata = {
  title: "Asesoría gratis 1 a 1: salís con un plan listo para ejecutar · Ramaruizmkt",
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
        <Prueba texto="Asesoría 1 a 1 con Rama Ruiz" sub="+US$700K gestionados en Meta Ads" />
        <h1>
          Traé tus dudas. Salís con <em>un plan listo para ejecutar</em>.
        </h1>
        <p className="ap-sub">
          Una llamada gratis de 30 minutos, vos y yo. Miramos tu negocio, respondo tus preguntas y ordenamos qué hacer
          primero para vender más.
        </p>
        <Video src={VIDEO} />
        <a href="#accion" className="btn btn-primary ap-big">
          Quiero mi asesoría gratis
        </a>
      </section>

      <section className="ap-sec">
        <span className="eyebrow">Por qué seguís trabado</span>
        <h2>No te falta información. Falta que alguien mire tu caso.</h2>
        <p className="ap-sub">
          Viste videos, guardaste posts, quizás hiciste un curso. Uno te dice que publiques más. Otro, que hagas
          anuncios. Otro, que cambies la oferta.
        </p>
        <p className="ap-sub">
          Todos pueden tener razón, pero ninguno vio tu negocio. Por eso probás de todo un poco y seguís sin saber qué
          es lo que te frena.
        </p>
      </section>

      <section className="ap-sec">
        <span className="eyebrow">Qué podés preguntarme</span>
        <h2>Vos traés el problema. Lo vemos juntos.</h2>
        <Checks
          items={[
            "“Publico todos los días y no vendo”",
            "“Hice anuncios, perdí plata y no sé qué falló”",
            "“Me preguntan el precio y desaparecen”",
            "“Un mes vendo bien y al otro casi nada”",
            "“No sé si el problema es mi oferta, mi precio o mi perfil”",
            "“Quiero lanzar y no sé por dónde empezar”",
          ]}
        />
        <p className="ap-hint ap-center ap-down">¿Lo tuyo no está en la lista? Traelo igual.</p>
      </section>

      <section className="ap-sec">
        <span className="eyebrow">Cómo son los 30 minutos</span>
        <h2>De la duda al plan</h2>
        <Lista
          items={[
            { t: "Me contás dónde estás", d: "Qué vendés, cómo te llegan hoy los clientes y qué te está trabando." },
            { t: "Encontramos el freno", d: "Miramos tu perfil, tu oferta y tus anuncios, si tenés. Te digo qué cambiaría y por qué." },
            { t: "Respondo tus preguntas", d: "Las que traigas anotadas y las que aparezcan en el momento. Sin palabras raras." },
            { t: "Armamos tu plan", d: "Te vas con los pasos en orden: qué hacer primero, qué después y qué dejar de hacer." },
          ]}
        />
      </section>

      <section className="ap-sec">
        <span className="eyebrow">Con quién hablás</span>
        <h2>Conmigo, directamente</h2>
        <CasoTino />
      </section>

      <section className="ap-sec">
        <span className="eyebrow">Antes de agendar</span>
        <h2>Lo que seguro te estás preguntando</h2>
        <Preguntas
          items={[
            { t: "¿Por qué es gratis?", d: "Porque la mejor forma de que conozcas cómo trabajo es ayudarte con algo concreto." },
            { t: "¿Y si nunca hice anuncios?", d: "Mejor: empezás con un plan y no a prueba y error. No necesitás saber nada técnico." },
            { t: "¿Qué tengo que llevar?", d: "Tus dudas anotadas y tu Instagram a mano. Si ya hacés anuncios, tené abierta tu cuenta." },
          ]}
        />
      </section>

      <section id="accion" className="ap-sec">
        <LeadForm
          oferta="mentoria"
          titulo="Contame qué querés resolver y elegí tu horario"
          boton="Elegir día y hora"
          mensaje="Hola Rama, soy {nombre} y quiero agendar la asesoría gratis."
          yaTexto="Ya tengo tus respuestas. Por el momento en que estás, lo que más te sirve es una asesoría gratis conmigo. Escribime y elegimos el horario."
          yaBoton="Agendar mi asesoría gratis"
          yaAgenda="Ya tengo tus respuestas. Por el momento en que estás, lo que más te sirve es una asesoría gratis de 30 minutos conmigo. Traé tus dudas y salís con un plan."
        />
        <p className="ap-hint ap-center ap-down">
          ¿Preferís arrancar por tu cuenta? <a href="/guia">Llevate la guía por US$1</a>.
        </p>
      </section>

      <Pie />
    </main>
  );
}
