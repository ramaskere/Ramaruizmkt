"use client";

import { useEffect, useState } from "react";

// Links de los eventos de Calendly. Vacío = se ofrece WhatsApp en lugar del calendario.
export const CALENDLY_SERVICIO = "https://calendly.com/ramaruiz199/asesoria-1-1-mkt";
export const CALENDLY_MENTORIA = "https://calendly.com/ramaruiz199/asesoria-1-1-mkt";

export type Contacto = { nombre?: string; email?: string };

// Pasa nombre y email de una landing a otra sin ponerlos en la URL (quedan solo en esta pestaña).
const CLAVE = "rm-contacto";
export function guardarContacto(c: Contacto) {
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify({ nombre: c.nombre, email: c.email }));
  } catch {}
}
export function leerContacto(): Contacto {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE) || "{}");
  } catch {
    return {};
  }
}

// Link del evento con nombre, email y UTM ya cargados. El origen propio (?o=) viaja en utm_term.
export function linkCalendly(url: string, c: Contacto) {
  const u = new URL(url);
  const q = new URLSearchParams(window.location.search);
  if (c.nombre) u.searchParams.set("name", c.nombre.trim());
  if (c.email) u.searchParams.set("email", c.email.trim());
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
    const v = q.get(k);
    if (v) u.searchParams.set(k, v);
  }
  if (q.get("o")) u.searchParams.set("utm_term", q.get("o")!);
  return u.toString();
}

export function Agenda({ url, contacto, oferta }: { url: string; contacto: Contacto; oferta: string }) {
  const [src, setSrc] = useState("");
  const { nombre, email } = contacto;

  useEffect(() => {
    const u = new URL(linkCalendly(url, { nombre, email }));
    u.searchParams.set("embed_domain", window.location.hostname);
    u.searchParams.set("embed_type", "Inline");
    setSrc(u.toString());
  }, [url, nombre, email]);

  // Calendly avisa cuando la persona confirma el turno.
  useEffect(() => {
    const alAgendar = (e: MessageEvent) => {
      if (e.origin === "https://calendly.com" && e.data?.event === "calendly.event_scheduled") {
        window.fbq?.("track", "Schedule", { content_name: oferta });
      }
    };
    window.addEventListener("message", alAgendar);
    return () => window.removeEventListener("message", alAgendar);
  }, [oferta]);

  if (!src) return null;
  return (
    <>
      <iframe className="ap-agenda" src={src} title="Elegí día y hora" />
      <p className="ap-hint ap-center">
        ¿No ves el calendario? <a href={src.replace(/&embed_(domain|type)=[^&]*/g, "")} target="_blank" rel="noopener">Abrilo acá</a>.
      </p>
    </>
  );
}
