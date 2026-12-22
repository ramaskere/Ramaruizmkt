"use client";

import { useEffect, useRef, useState } from "react";
import { whatsappLink } from "../lib/whatsapp";
import { rastreo } from "../lib/rastreo";
import { Agenda, CALENDLY_MENTORIA, borrarEncuesta, guardarEncuesta, leerEncuesta, type Contacto } from "../lib/calendly";

const SIN_VENTAS = "Todavía no vendo";
const MOMENTO = [SIN_VENTAS, "Vendo por orgánico o recomendación", "Ya hago anuncios"];
const FRENO = [
  "No me llegan clientes",
  "Me escriben, pero no compran",
  "Los anuncios no me funcionan",
  "Un mes vendo bien y al otro casi nada",
  "No sé por dónde empezar",
  "Otra cosa",
];
const FACTURACION = ["Menos de US$1.000", "US$1.000 a 3.000", "US$3.000 a 10.000", "Más de US$10.000"];

type Paso = "momento" | "freno" | "detalle" | "facturacion" | "datos";
type Estado = "cargando" | "encuesta" | "enviando" | "error" | "agenda" | "ya";

export default function Encuesta() {
  const [estado, setEstado] = useState<Estado>("cargando");
  const [contacto, setContacto] = useState<Contacto>({});
  const [r, setR] = useState<Record<string, string>>({});
  const [i, setI] = useState(0);
  const [error, setError] = useState("");
  const caja = useRef<HTMLDivElement>(null);
  const mover = useRef(false);

  // Quien ya completó una encuesta (acá o en /aplicar) va directo al calendario.
  useEffect(() => {
    const previa = leerEncuesta();
    const ya = new URLSearchParams(window.location.search).get("ya") === "1";
    setContacto(previa || {});
    setEstado(previa || ya ? "ya" : "encuesta");
  }, []);

  useEffect(() => {
    if (!mover.current) return;
    mover.current = false;
    caja.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [i, estado]);

  // Al que todavía no vende no se le pregunta cuánto factura.
  const pasos: Paso[] = ["momento", "freno", "detalle", ...(r.tipo === SIN_VENTAS ? [] : (["facturacion"] as Paso[])), "datos"];
  const paso = pasos[i];
  const set = (k: string, v: string) => setR((x) => ({ ...x, [k]: v }));
  const falta = (...ks: string[]) => ks.some((k) => !(r[k] || "").trim());

  function validar() {
    if (paso === "momento" && falta("tipo")) return "Elegí una opción.";
    if (paso === "freno" && falta("freno")) return "Elegí una opción.";
    if (paso === "detalle" && falta("producto", "duda")) return "Completá los campos para seguir.";
    if (paso === "facturacion" && falta("facturacion")) return "Elegí una opción.";
    if (paso === "datos" && falta("nombre", "email", "instagram", "whatsapp")) return "Completá tus datos para agendar.";
    if (paso === "datos" && !/^\S+@\S+\.\S+$/.test(r.email.trim())) return "Revisá tu email.";
    return "";
  }

  async function siguiente() {
    const e = validar();
    setError(e);
    if (e) return;
    if (i < pasos.length - 1) {
      mover.current = true;
      return setI(i + 1);
    }
    setEstado("enviando");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...r, facturacion: r.tipo === SIN_VENTAS ? "" : r.facturacion, oferta: "mentoria", ...rastreo() }),
      });
      if (!res.ok) throw new Error();
      window.fbq?.("track", "Lead", { content_name: "mentoria" });
      guardarEncuesta({ nombre: r.nombre, email: r.email, nivel: "mentoria" });
      setContacto({ nombre: r.nombre, email: r.email });
      mover.current = true;
      setEstado("agenda");
    } catch {
      setEstado("error");
    }
  }

  function deNuevo() {
    borrarEncuesta();
    setContacto({});
    setR({});
    setI(0);
    mover.current = true;
    setEstado("encuesta");
  }

  if (estado === "cargando") return <div className="ap-quiz" style={{ minHeight: 420 }} />;

  if (estado === "agenda" || estado === "ya") {
    const nombre = (contacto.nombre || "").split(" ")[0];
    return (
      <div className="ap-quiz ap-done" ref={caja}>
        <h3>
          {estado === "agenda" ? "¡Listo" : "¡Hola"}
          {nombre ? `, ${nombre}` : ""}! Elegí día y hora
        </h3>
        <p>
          {estado === "agenda"
            ? "Tus datos ya están cargados. Solo te falta elegir el horario."
            : "Ya tengo tus respuestas, no hace falta que las completes otra vez. Elegí un horario, traé tus dudas y salís con un plan."}
        </p>
        <Agenda url={CALENDLY_MENTORIA} contacto={contacto} oferta="mentoria" />
        {estado === "ya" && (
          <p className="ap-hint ap-center">
            {nombre ? `¿No sos ${nombre} o cambió algo? ` : "¿Todavía no la completaste? "}
            <button type="button" className="ap-link" onClick={deNuevo}>
              Completar la encuesta
            </button>
          </p>
        )}
      </div>
    );
  }

  const radio = (k: string, ops: string[]) => (
    <div className="ap-ops">
      {ops.map((v) => (
        <button type="button" key={v} className="ap-op" aria-pressed={r[k] === v} onClick={() => set(k, v)}>
          <b>{v}</b>
        </button>
      ))}
    </div>
  );
  const campo = (k: string, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="ap-field">
      {label}
      <input value={r[k] || ""} onChange={(e) => set(k, e.target.value)} {...extra} />
    </label>
  );

  return (
    <div className="ap-quiz" ref={caja}>
      <div className="ap-qhead">
        <span>
          PREGUNTA {String(i + 1).padStart(2, "0")} <small>/ {pasos.length}</small>
        </span>
        <small>~1 min · Asesoría gratis</small>
      </div>
      <div className="ap-track">
        <div style={{ width: `${((i + 1) / pasos.length) * 100}%` }} />
      </div>

      {paso === "momento" && (
        <>
          <h3>¿En qué momento estás?</h3>
          {radio("tipo", MOMENTO)}
        </>
      )}
      {paso === "freno" && (
        <>
          <h3>¿Qué es lo que más te frena hoy?</h3>
          {radio("freno", FRENO)}
        </>
      )}
      {paso === "detalle" && (
        <>
          <h3>Contame tu caso</h3>
          {campo("producto", "¿Qué vendés o querés vender?", { maxLength: 300, placeholder: "Ej. Curso de inglés para médicos" })}
          <label className="ap-field">
            ¿Qué querés resolver en la llamada?
            <textarea
              rows={3}
              maxLength={500}
              value={r.duda || ""}
              onChange={(e) => set("duda", e.target.value)}
              placeholder="Escribí tus dudas como te salgan. Así llego preparado."
            />
          </label>
        </>
      )}
      {paso === "facturacion" && (
        <>
          <h3>¿Cuánto facturás por mes hoy?</h3>
          <p className="ap-hint">Me sirve para armar un plan a tu medida.</p>
          {radio("facturacion", FACTURACION)}
        </>
      )}
      {paso === "datos" && (
        <>
          <h3>Último paso y elegís tu horario</h3>
          {campo("nombre", "Nombre", { maxLength: 80, autoComplete: "name" })}
          {campo("email", "Email", { type: "email", maxLength: 120, autoComplete: "email", placeholder: "Acá te llega el link de la llamada" })}
          {campo("instagram", "Tu Instagram", { maxLength: 60, placeholder: "@tucuenta" })}
          {campo("whatsapp", "WhatsApp (con código de país)", { maxLength: 30, inputMode: "tel", autoComplete: "tel", placeholder: "+54 9 ..." })}
          <input className="ap-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={r.empresa || ""} onChange={(e) => set("empresa", e.target.value)} />
          <p className="ap-hint">Uso tus datos solo para contactarte por esto.</p>
        </>
      )}

      {error && <p className="ap-err">{error}</p>}
      {estado === "error" && (
        <p className="ap-err">
          No se pudo enviar. Probá de nuevo o <a href={whatsappLink("Hola Rama, quiero agendar la asesoría gratis.")}>escribime por WhatsApp</a>.
        </p>
      )}

      <div className="ap-nav">
        <button type="button" className="ap-back" disabled={i === 0} onClick={() => (setError(""), setI(i - 1))}>
          ← Atrás
        </button>
        <button type="button" className="btn btn-primary" disabled={estado === "enviando"} onClick={siguiente}>
          {i < pasos.length - 1 ? "Siguiente →" : estado === "enviando" ? "Enviando..." : "Elegir día y hora"}
        </button>
      </div>
    </div>
  );
}
