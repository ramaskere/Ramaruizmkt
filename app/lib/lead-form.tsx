"use client";

import { useEffect, useRef, useState } from "react";
import { whatsappLink } from "./whatsapp";
import { rastreo } from "./rastreo";
import { Agenda, CALENDLY_MENTORIA, guardarContacto, leerContacto, type Contacto } from "./calendly";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

type Props = {
  oferta: "mentoria" | "ebook";
  titulo: string;
  boton: string;
  // Después de dejar los datos: abre este link (pago) o, si está vacío, WhatsApp con este mensaje.
  destino?: string;
  mensaje: string;
  // Texto cuando la persona llega desde otra landing y ya dejó sus datos (?ya=1).
  yaTexto: string;
  yaBoton: string;
  // Texto de ?ya=1 cuando hay calendario.
  yaAgenda?: string;
};

export default function LeadForm({ oferta, titulo, boton, destino, mensaje, yaTexto, yaBoton, yaAgenda }: Props) {
  const [ya, setYa] = useState(false);
  const [r, setR] = useState<Record<string, string>>({});
  const [estado, setEstado] = useState<"idle" | "enviando" | "error" | "agenda">("idle");
  const [contacto, setContacto] = useState<Contacto>({});
  const caja = useRef<HTMLDivElement>(null);
  const agenda = oferta === "mentoria" ? CALENDLY_MENTORIA : "";

  useEffect(() => {
    setYa(new URLSearchParams(window.location.search).get("ya") === "1");
    setContacto(leerContacto());
  }, []);
  useEffect(() => {
    if (estado === "agenda") caja.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [estado]);

  // "Hola Rama, soy {nombre} y quiero..." -> sin nombre queda "Hola Rama, quiero..."
  const texto = (nombre = "") => (nombre ? mensaje.replace("{nombre}", nombre) : mensaje.replace(/ soy \{nombre\} y/, ""));
  const ir = (nombre: string) => {
    const url = destino || whatsappLink(texto(nombre));
    window.location.href = url;
  };

  if (agenda && (ya || estado === "agenda")) {
    const nombre = (contacto.nombre || "").split(" ")[0];
    return (
      <div className="ap-quiz ap-done" ref={caja}>
        <h3>{estado === "agenda" ? `¡Listo${nombre ? `, ${nombre}` : ""}! Elegí día y hora` : "Elegí día y hora"}</h3>
        <p>{estado === "agenda" ? "Tus datos ya están cargados. Solo te falta elegir el horario." : yaAgenda}</p>
        <Agenda url={agenda} contacto={contacto} oferta={oferta} />
      </div>
    );
  }

  if (ya) {
    return (
      <div className="ap-quiz ap-done">
        <p>{yaTexto}</p>
        <a className="btn btn-primary ap-big" href={destino || whatsappLink(texto())} rel="noopener">
          {yaBoton}
        </a>
      </div>
    );
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEstado("enviando");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...r, oferta, ...rastreo() }),
      });
      if (!res.ok) throw new Error();
      window.fbq?.("track", "Lead", { content_name: oferta });
      guardarContacto(r);
      if (agenda) {
        setContacto({ nombre: r.nombre, email: r.email });
        return setEstado("agenda");
      }
      ir((r.nombre || "").split(" ")[0]);
    } catch {
      setEstado("error");
    }
  }

  const campo = (k: string, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="ap-field">
      {label}
      <input value={r[k] || ""} onChange={(e) => setR((x) => ({ ...x, [k]: e.target.value }))} {...extra} />
    </label>
  );

  return (
    <form className="ap-quiz" onSubmit={enviar}>
      <h3>{titulo}</h3>
      {campo("nombre", "Nombre", { required: true, maxLength: 80, autoComplete: "name" })}
      {oferta === "mentoria" && campo("email", "Email", { required: true, type: "email", maxLength: 120, autoComplete: "email", placeholder: "Acá te llega el link de la llamada" })}
      {campo("instagram", "Tu Instagram", { required: true, maxLength: 60, placeholder: "@tucuenta" })}
      {campo("whatsapp", "WhatsApp (con código de país)", { required: true, maxLength: 30, inputMode: "tel", autoComplete: "tel", placeholder: "+54 9 ..." })}
      {oferta === "mentoria" && campo("producto", "¿Qué vendés o vas a vender?", { required: true, maxLength: 300 })}
      {oferta === "mentoria" && campo("duda", "¿Qué querés resolver en la llamada?", { required: true, maxLength: 500, placeholder: "Ej. Hago anuncios y no me compran" })}
      <input className="ap-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={r.empresa || ""} onChange={(e) => setR((x) => ({ ...x, empresa: e.target.value }))} />
      {estado === "error" && (
        <p className="ap-err">
          No se pudo enviar. Probá de nuevo o <a href={whatsappLink(texto())}>escribime por WhatsApp</a>.
        </p>
      )}
      <button className="btn btn-primary ap-big ap-full" disabled={estado === "enviando"}>
        {estado === "enviando" ? "Enviando..." : boton}
      </button>
      <p className="ap-hint ap-center">Uso tus datos solo para contactarte por esto.</p>
    </form>
  );
}
