import type { Metadata } from "next";
import LeadForm from "../lib/lead-form";
import { Barra, CasoTino, Checks, Lista, Pie, Pixel, Prueba, Video } from "../lib/ofertas-ui";

// OFERTA 2 · MENTORÍA. Promesa: en 4 semanas lanzás tus propios anuncios, con Rama al lado.
export const metadata: Metadata = {
  title: "Mentoría 1 a 1: lanzá tus propios anuncios en 4 semanas · Ramaruizmkt",
  description:
    "4 semanas 1 a 1 para armar tu estrategia, crear tus anuncios y lanzar tu campaña en Meta Ads sin quemar plata.",
};

// Video de la mentoría: ruta en /public. Vacío = no se muestra.
const VIDEO = "";

export default function MentoriaPage() {
  return (
    <main className="ap">
      <Pixel />
      <Barra cta="Quiero la mentoría" />

      <section className="ap-hero">
        <Prueba texto="Mentoría 1 a 1 con Rama Ruiz" sub="+US$700K gestionados en Meta Ads" />
        <h1>
          En 4 semanas <em>lanzás tus propios anuncios</em> y aprendés a vender con Meta Ads, sin quemar plata.
        </h1>
        <p className="ap-sub">
          Armamos juntos tu estrategia, tus guiones y tu campaña. Vos la lanzás y yo te acompaño semana a semana hasta
          que sepas leer los números y decidir solo.
        </p>
        <Video src={VIDEO} />
        <a href="#accion" className="btn btn-primary ap-big">
          Quiero la mentoría
        </a>
      </section>

      <section className="ap-sec">
        <span className="eyebrow">Cómo son las 4 semanas</span>
        <h2>De cero a tu campaña funcionando</h2>
        <Lista
          items={[
            { t: "Semana 1 · Diagnóstico", d: "Revisamos tu oferta, tu perfil y tu embudo. Dejamos el píxel y la cuenta listos para pautar." },
            { t: "Semana 2 · Estructura", d: "Armamos tu estrategia de campañas, públicos y presupuesto con mi plantilla." },
            { t: "Semana 3 · Anuncios", d: "Elegimos los ángulos, escribimos los guiones y creás tus anuncios con IA o con tu material." },
            { t: "Semana 4 · Lanzar y optimizar", d: "Lanzás la campaña y aprendés a leer métricas: qué pausar, qué escalar y cuánto subir." },
          ]}
        />
      </section>

      <section className="ap-sec">
        <span className="eyebrow">Qué incluye</span>
        <h2>Todo lo que necesitás para hacerlo vos</h2>
        <Checks
          items={[
            "4 llamadas 1 a 1 conmigo, una por semana",
            "Revisión de tu cuenta entre llamadas, por audio o video",
            "WhatsApp directo de lunes a viernes",
            "Plantillas: checklist antes de pautar, estrategia de campañas, guiones y análisis de métricas",
            "Si después querés que lo haga yo, lo que pagaste se descuenta del servicio",
          ]}
        />
      </section>

      <section className="ap-sec">
        <span className="eyebrow">Para quién es</span>
        <h2>Es para vos si...</h2>
        <Checks
          items={[
            "Tenés tu curso, mentoría o programa, o estás por lanzarlo",
            "Querés dejar de depender solo del orgánico",
            "Preferís aprender a hacerlo antes que delegarlo",
          ]}
        />
      </section>

      <section className="ap-sec">
        <span className="eyebrow">Quién te acompaña</span>
        <h2>Lo mismo que uso con mis clientes</h2>
        <CasoTino />
      </section>

      <section id="accion" className="ap-sec">
        <LeadForm
          oferta="mentoria"
          titulo="Dejame tus datos y te cuento cómo arrancamos"
          boton="Quiero la mentoría"
          mensaje="Hola Rama, soy {nombre} y quiero saber de la mentoría."
          yaTexto="Ya tengo tus respuestas. Por el momento en que estás, la mentoría es lo que más te sirve. Escribime y te cuento cómo arrancamos."
          yaBoton="Quiero saber de la mentoría"
          yaAgenda="Ya tengo tus respuestas. Por el momento en que estás, la mentoría es lo que más te sirve. Elegí un horario y lo vemos en una llamada."
        />
        <p className="ap-hint ap-center ap-down">
          ¿Preferís arrancar solo? <a href="/guia">Llevate la guía por US$1</a>.
        </p>
      </section>

      <Pie />
    </main>
  );
}
