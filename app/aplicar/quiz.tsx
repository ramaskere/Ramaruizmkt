"use client";

import { useEffect, useRef, useState } from "react";
import { whatsappLink } from "../lib/whatsapp";
import { rastreo, siguienteLanding } from "../lib/rastreo";
import { Agenda, CALENDLY_SERVICIO, borrarEncuesta, guardarEncuesta, leerEncuesta } from "../lib/calendly";

type Opcion = { v: string; d?: string };
const TIPO: Opcion[] = [
  { v: "Tengo mi propio infoproducto", d: "Vendo mi curso, mentoría o programa." },
  { v: "Estoy por lanzar", d: "Todavía no hice mis primeras ventas." },
  { v: "Trabajo para otro infoproductor", d: "Soy closer, setter o parte de un equipo." },
];
const PRODUCTOS: Opcion[] = [
  { v: "Curso grabado", d: "La persona compra y lo hace a su ritmo." },
  { v: "Mentoría o coaching", d: "Acompañamiento 1 a 1 o en grupo." },
  { v: "Comunidad o membresía", d: "Pago mensual por acceso." },
  { v: "Servicio o consultoría", d: "Hacés el trabajo para tu cliente." },
];
const PRECIOS = [10, 30, 50, 100, 200, 300, 500, 1000, 2000, 3000, 5000];
const DURACION = ["Un solo pago", "1 a 6 meses", "6 a 12 meses", "Más de un año"];
const FACTURACION = ["Menos de US$1.000", "US$1.000 a 3.000", "US$3.000 a 10.000", "Más de US$10.000"];
const ADS = ["Nunca hice anuncios", "Solo promocioné publicaciones", "Sí, desde el Administrador de anuncios", "Sí, me los hacía otra persona"];
const INVERSION = ["Menos de US$300", "US$300 a 1.000", "US$1.000 a 3.000", "Más de US$3.000"];

const precio = (i: number) => (i === PRECIOS.length - 1 ? "US$5.000+" : `US$${PRECIOS[i].toLocaleString("es-AR")}`);
const TOTAL = 6;

export default function Quiz() {
  const [paso, setPaso] = useState(1);
  const [r, setR] = useState<Record<string, string>>({});
  const [productos, setProductos] = useState<string[]>([]);
  const [pMin, setPMin] = useState(3);
  const [pMax, setPMax] = useState(7);
  const [error, setError] = useState("");
  const [estado, setEstado] = useState<"idle" | "enviando" | "ok" | "error">("idle");

  const primera = useRef(true);
  const quieto = useRef(false); // no mover la pantalla cuando el calendario aparece al cargar
  // Quien ya aplicó y calificó va directo al calendario.
  const [vuelve, setVuelve] = useState(false);
  useEffect(() => {
    const previa = leerEncuesta();
    if (previa?.nivel !== "servicio") return;
    quieto.current = true;
    setR({ nombre: previa.nombre || "", email: previa.email || "" });
    setVuelve(true);
    setEstado("ok");
  }, []);

  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (primera.current) return void (primera.current = false);
    if (quieto.current) return void (quieto.current = false);
    caja.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [paso, estado]);

  const set = (k: string, v: string) => setR((x) => ({ ...x, [k]: v }));
  const falta = (...ks: string[]) => ks.some((k) => !(r[k] || "").trim());

  function validar() {
    if (paso === 1 && falta("tipo")) return "Elegí una opción.";
    if (paso === 2 && (!productos.length || falta("producto"))) return "Completá los campos para seguir.";
    if (paso === 3 && falta("duracion")) return "Elegí cuánto tiempo se queda un cliente.";
    if (paso === 4 && falta("facturacion", "ads")) return "Completá los campos para seguir.";
    if (paso === 5 && falta("inversion", "meta")) return "Completá los campos para seguir.";
    if (paso === 6 && falta("nombre", "email", "instagram", "whatsapp")) return "Completá tus datos para que te contacte.";
    if (paso === 6 && !/^\S+@\S+\.\S+$/.test(r.email.trim())) return "Revisá tu email.";
    return "";
  }

  async function siguiente() {
    const e = validar();
    setError(e);
    if (e) return;
    if (paso < TOTAL) return setPaso(paso + 1);
    setEstado("enviando");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...r,
          productos: productos.join(", "),
          precio: `${precio(pMin)} a ${precio(pMax)}`,
          oferta: "servicio",
          ...rastreo(),
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error();
      window.fbq?.("track", "Lead", { content_name: "aplicacion" });
      guardarEncuesta({ nombre: r.nombre, email: r.email, nivel: j.nivel });
      // Si no califica para el servicio, pasa a la landing de la oferta siguiente.
      if (j.nivel === "mentoria") return void (window.location.href = siguienteLanding("/mentoria"));
      if (j.nivel !== "servicio") return void (window.location.href = siguienteLanding("/guia"));
      setEstado("ok");
    } catch {
      setEstado("error");
    }
  }

  const Radio = ({ k, ops }: { k: string; ops: Opcion[] | string[] }) => (
    <div className="ap-ops">
      {ops.map((o) => {
        const { v, d } = typeof o === "string" ? { v: o, d: "" } : o;
        return (
          <button type="button" key={v} className="ap-op" aria-pressed={r[k] === v} onClick={() => set(k, v)}>
            <b>{v}</b>
            {d && <small>{d}</small>}
          </button>
        );
      })}
    </div>
  );

  const nombre = (r.nombre || "").split(" ")[0];

  if (estado === "ok" && CALENDLY_SERVICIO) {
    return (
      <div className="ap-quiz ap-done" ref={caja}>
        <h2>¡Listo{nombre ? `, ${nombre}` : ""}!</h2>
        <p>
          {vuelve
            ? "Ya tengo tus respuestas, no hace falta que las completes otra vez. Elegí el día y la hora de la llamada."
            : "Por lo que me contaste, podemos trabajar juntos. Elegí el día y la hora de la llamada. Tus datos ya están cargados."}
        </p>
        <Agenda url={CALENDLY_SERVICIO} contacto={{ nombre: r.nombre, email: r.email }} oferta="servicio" />
        {vuelve && (
          <p className="ap-hint ap-center">
            ¿No sos {nombre || "vos"} o cambió algo?{" "}
            <button type="button" className="ap-link" onClick={() => (borrarEncuesta(), setR({}), setVuelve(false), setEstado("idle"))}>
              Completar la encuesta
            </button>
          </p>
        )}
      </div>
    );
  }

  if (estado === "ok") {
    return (
      <div className="ap-quiz ap-done" ref={caja}>
        <h2>¡Listo{nombre ? `, ${nombre}` : ""}!</h2>
        <p>Por lo que me contaste, podemos trabajar juntos. Escribime por WhatsApp y elegimos el día de la llamada.</p>
        <a
          className="btn btn-primary ap-big"
          href={whatsappLink(`Hola Rama, soy ${nombre} y completé la aplicación. ¿Qué día hacemos la llamada?`)}
          target="_blank"
          rel="noopener"
        >
          Elegir día por WhatsApp
        </a>
      </div>
    );
  }

  return (
    <div className="ap-quiz" ref={caja}>
      <div className="ap-qhead">
        <span>
          PREGUNTA {String(paso).padStart(2, "0")} <small>/ {TOTAL}</small>
        </span>
        <small>~2 min · 1 a 1 con Rama</small>
      </div>
      <div className="ap-track">
        <div style={{ width: `${(paso / TOTAL) * 100}%` }} />
      </div>

      {paso === 1 && (
        <>
          <h3>¿Cuál te describe mejor?</h3>
          <Radio k="tipo" ops={TIPO} />
        </>
      )}

      {paso === 2 && (
        <>
          <h3>¿Qué vendés?</h3>
          <p className="ap-hint">Elegí todas las que apliquen.</p>
          <div className="ap-ops">
            {PRODUCTOS.map(({ v, d }) => (
              <button
                type="button"
                key={v}
                className="ap-op ap-check"
                aria-pressed={productos.includes(v)}
                onClick={() => setProductos((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]))}
              >
                <b>{v}</b>
                <small>{d}</small>
              </button>
            ))}
          </div>
          <label className="ap-field">
            Contame tu producto
            <textarea
              rows={2}
              maxLength={500}
              value={r.producto || ""}
              onChange={(e) => set("producto", e.target.value)}
              placeholder="Ej. Mentoría de 3 meses para nutricionistas que quieren conseguir pacientes online."
            />
          </label>
        </>
      )}

      {paso === 3 && (
        <>
          <h3>¿En qué rango de precio vendés?</h3>
          <p className="ap-price">
            {precio(pMin)} <span>a</span> {precio(pMax)}
          </p>
          <div className="ap-range">
            <input
              type="range"
              min={0}
              max={PRECIOS.length - 1}
              value={pMin}
              aria-label="Precio más bajo"
              onChange={(e) => setPMin(Math.min(+e.target.value, pMax))}
            />
            <input
              type="range"
              min={0}
              max={PRECIOS.length - 1}
              value={pMax}
              aria-label="Precio más alto"
              onChange={(e) => setPMax(Math.max(+e.target.value, pMin))}
            />
          </div>
          <h3>¿Cuánto tiempo se queda un cliente con vos?</h3>
          <Radio k="duracion" ops={DURACION} />
        </>
      )}

      {paso === 4 && (
        <>
          <h3>¿Cuánto facturás por mes hoy?</h3>
          <Radio k="facturacion" ops={FACTURACION} />
          <h3>¿Hiciste anuncios alguna vez?</h3>
          <Radio k="ads" ops={ADS} />
        </>
      )}

      {paso === 5 && (
        <>
          <h3>¿Cuánto podés invertir en anuncios por mes?</h3>
          <Radio k="inversion" ops={INVERSION} />
          <label className="ap-field">
            ¿Qué querés lograr en los próximos 90 días?
            <textarea rows={2} maxLength={500} value={r.meta || ""} onChange={(e) => set("meta", e.target.value)} />
          </label>
        </>
      )}

      {paso === 6 && (
        <>
          <h3>¿A dónde te escribo?</h3>
          <label className="ap-field">
            Nombre
            <input maxLength={80} autoComplete="name" value={r.nombre || ""} onChange={(e) => set("nombre", e.target.value)} />
          </label>
          <label className="ap-field">
            Email
            <input type="email" maxLength={120} autoComplete="email" placeholder="Acá te llega el link de la llamada" value={r.email || ""} onChange={(e) => set("email", e.target.value)} />
          </label>
          <label className="ap-field">
            Tu Instagram
            <input maxLength={60} placeholder="@tucuenta" value={r.instagram || ""} onChange={(e) => set("instagram", e.target.value)} />
          </label>
          <label className="ap-field">
            WhatsApp (con código de país)
            <input maxLength={30} inputMode="tel" autoComplete="tel" placeholder="+54 9 ..." value={r.whatsapp || ""} onChange={(e) => set("whatsapp", e.target.value)} />
          </label>
          <label className="ap-field">
            Link de tu página de venta (opcional)
            <input maxLength={200} inputMode="url" placeholder="https://" value={r.web || ""} onChange={(e) => set("web", e.target.value)} />
          </label>
          <input className="ap-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={r.empresa || ""} onChange={(e) => set("empresa", e.target.value)} />
          <p className="ap-hint">Uso tus datos solo para contactarte por esta aplicación.</p>
        </>
      )}

      {error && <p className="ap-err">{error}</p>}
      {estado === "error" && (
        <p className="ap-err">
          No se pudo enviar. Probá de nuevo o <a href={whatsappLink("Hola Rama, quiero aplicar.")}>escribime por WhatsApp</a>.
        </p>
      )}

      <div className="ap-nav">
        <button type="button" className="ap-back" disabled={paso === 1} onClick={() => (setError(""), setPaso(paso - 1))}>
          ← Atrás
        </button>
        <button type="button" className="btn btn-primary" disabled={estado === "enviando"} onClick={siguiente}>
          {paso < TOTAL ? "Siguiente →" : estado === "enviando" ? "Enviando..." : "Enviar aplicación"}
        </button>
      </div>
    </div>
  );
}
