"use client";

import { useEffect, useRef, useState } from "react";

// Evento de Cal.com (usuario/evento). Vacío = se ofrece WhatsApp en lugar del calendario.
export const CAL_SERVICIO = "rama-ruiz-iefkmc/asesoria-1-1-marketing";
export const CAL_MENTORIA = "rama-ruiz-iefkmc/asesoria-1-1-marketing";

export type Contacto = { nombre?: string; email?: string };

// Recuerda en este navegador, por 30 días, quién ya completó una encuesta para no pedírsela otra vez.
const CLAVE = "rm-encuesta";
const VENCE = 30 * 24 * 3600e3;
export function guardarEncuesta(c: Contacto & { nivel: string }) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ ...c, ts: Date.now() }));
  } catch {}
}
export function leerEncuesta(): (Contacto & { nivel: string }) | null {
  try {
    const e = JSON.parse(localStorage.getItem(CLAVE) || "null");
    return e && Date.now() - e.ts < VENCE ? e : null;
  } catch {
    return null;
  }
}
export function borrarEncuesta() {
  try {
    localStorage.removeItem(CLAVE);
  } catch {}
}

// Nombre, email y UTM que se pasan ya cargados a Cal.com. El origen propio (?o=) viaja en utm_term.
function datosCal(c: Contacto) {
  const q = new URLSearchParams(window.location.search);
  const d: Record<string, string> = {};
  if (c.nombre) d.name = c.nombre.trim();
  if (c.email) d.email = c.email.trim();
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
    const v = q.get(k);
    if (v) d[k] = v;
  }
  if (q.get("o")) d.utm_term = q.get("o")!;
  return d;
}

type CalFn = { (...a: unknown[]): void; q?: unknown[]; ns?: Record<string, CalFn>; loaded?: boolean };

// Cargador oficial de Cal.com: encola las llamadas hasta que baja embed.js.
function cal(): CalFn {
  const w = window as unknown as { Cal?: CalFn };
  if (!w.Cal) {
    const c: CalFn = (...a) => void c.q!.push(a);
    c.q = [];
    c.ns = {};
    c.loaded = true;
    w.Cal = c;
    const s = document.createElement("script");
    s.src = "https://app.cal.com/embed/embed.js";
    s.async = true;
    document.head.appendChild(s);
    c("init", { origin: "https://app.cal.com" });
  }
  return w.Cal;
}

export function Agenda({ evento, contacto, oferta }: { evento: string; contacto: Contacto; oferta: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const [link, setLink] = useState("");
  const { nombre, email } = contacto;

  useEffect(() => {
    const datos = datosCal({ nombre, email });
    setLink(`https://cal.com/${evento}?${new URLSearchParams(datos)}`);
    const el = document.createElement("div");
    caja.current!.replaceChildren(el);
    const C = cal();
    C("inline", { elementOrSelector: el, calLink: evento, config: { ...datos, theme: "dark", layout: "month_view" } });
    // Cal.com avisa cuando la persona confirma el turno.
    const alAgendar = () => window.fbq?.("track", "Schedule", { content_name: oferta });
    C("on", { action: "bookingSuccessfulV2", callback: alAgendar });
    return () => {
      C("off", { action: "bookingSuccessfulV2", callback: alAgendar });
      el.remove();
    };
  }, [evento, nombre, email, oferta]);

  return (
    <>
      <div className="ap-agenda" ref={caja} />
      <p className="ap-hint ap-center">
        ¿No ves el calendario? <a href={link || `https://cal.com/${evento}`} target="_blank" rel="noopener">Abrilo acá</a>.
      </p>
    </>
  );
}
