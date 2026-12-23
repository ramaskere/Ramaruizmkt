"use client";

import { useEffect, useState } from "react";
import { whatsappLink } from "./whatsapp";
import { rastreo } from "./rastreo";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

type Props = {
  oferta: "ebook";
  titulo: string;
  boton: string;
  // Después de dejar los datos: abre este link (pago) o, si está vacío, WhatsApp con este mensaje.
  destino?: string;
  mensaje: string;
  // Texto cuando la persona llega desde otra landing y ya dejó sus datos (?ya=1).
  yaTexto: string;
  yaBoton: string;
};

export default function LeadForm({ oferta, titulo, boton, destino, mensaje, yaTexto, yaBoton }: Props) {
  const [ya, setYa] = useState(false);
  const [r, setR] = useState<Record<string, string>>({});
  const [estado, setEstado] = useState<"idle" | "enviando" | "error">("idle");

  useEffect(() => setYa(new URLSearchParams(window.location.search).get("ya") === "1"), []);

  // "Hola Rama, soy {nombre} y quiero..." -> sin nombre queda "Hola Rama, quiero..."
  const texto = (nombre = "") => (nombre ? mensaje.replace("{nombre}", nombre) : mensaje.replace(/ soy \{nombre\} y/, ""));
  const ir = (nombre: string) => {
    const url = destino || whatsappLink(texto(nombre));
    window.location.href = url;
  };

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
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error();
    } catch {
      // Con link de pago, que no se guarde el lead no puede frenar la compra.
      if (!destino) return setEstado("error");
    }
    window.fbq?.("track", "Lead", { content_name: oferta });
    ir((r.nombre || "").split(" ")[0]);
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
      {campo("instagram", "Tu Instagram", { required: true, maxLength: 60, placeholder: "@tucuenta" })}
      {campo("whatsapp", "WhatsApp (con código de país)", { required: true, maxLength: 30, inputMode: "tel", autoComplete: "tel", placeholder: "+54 9 ..." })}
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
