// Lógica del lead que comparten el servidor (/api/lead) y las encuestas.
type Datos = Record<string, unknown>;
const txt = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Servicio: ya vende, factura +US$1K y puede invertir +US$300 en ads. Mentoría: tiene o está por lanzar su producto. Ebook: el resto.
export function nivelDe(b: Datos) {
  const oferta = txt(b.oferta, 20);
  if (oferta === "mentoria" || oferta === "ebook") return oferta;
  const tipo = txt(b.tipo, 60);
  const propio = tipo === "Tengo mi propio infoproducto";
  if (propio && !txt(b.inversion, 40).startsWith("Menos") && !txt(b.facturacion, 40).startsWith("Menos")) return "servicio";
  return propio || tipo === "Estoy por lanzar" ? "mentoria" : "ebook";
}

// Respuestas en texto, una por línea. Van a las notas del panel y a las de la reserva de Cal.com.
export function respuestas(b: Datos) {
  return [
    `WhatsApp: ${txt(b.whatsapp, 30)}`,
    `Email: ${txt(b.email, 120)}`,
    `Perfil: ${txt(b.tipo, 60)}`,
    `Vende: ${[txt(b.productos, 120), txt(b.producto, 500)].filter(Boolean).join(". ")}`,
    [txt(b.precio, 40) && `Precio: ${txt(b.precio, 40)}`, txt(b.duracion, 30) && `Cliente se queda: ${txt(b.duracion, 30)}`].filter(Boolean).join(" · "),
    [txt(b.facturacion, 40) && `Factura: ${txt(b.facturacion, 40)}`, txt(b.ads, 60) && `Ads: ${txt(b.ads, 60)}`].filter(Boolean).join(" · "),
    `Lo que lo frena: ${txt(b.freno, 60)}`,
    `Puede invertir en ads: ${txt(b.inversion, 40)}`,
    `Meta 90 días: ${txt(b.meta, 500)}`,
    `Web: ${txt(b.web, 200)}`,
  ].filter((l) => l && !/:\s*$/.test(l)); // saca las líneas sin respuesta
}

// Lo mismo, redactado para que la persona lo vea en su reserva.
export function notasReserva(b: Datos) {
  return [...respuestas(b).filter((l) => !l.startsWith("Email:")), txt(b.instagram, 60) && `Instagram: ${txt(b.instagram, 60)}`]
    .filter(Boolean)
    .join("\n")
    .replace("Lo que lo frena:", "Lo que más me frena:")
    .replace("Vende:", "Vendo:")
    .replace("Factura:", "Facturo:")
    .replace("Cliente se queda:", "Un cliente se queda:")
    .replace("Puede invertir en ads:", "Puedo invertir en anuncios:")
    .replace("Perfil:", "Mi momento:");
}

// Guarda el lead en el panel. Si el panel falla o tarda, la persona sigue igual al calendario.
export async function enviarLead(datos: Datos): Promise<string> {
  try {
    const res = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
      keepalive: true,
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return (await res.json()).nivel || nivelDe(datos);
    console.error("El lead no se guardó en el panel:", res.status);
  } catch {
    console.error("El lead no se guardó en el panel");
  }
  return nivelDe(datos);
}

// "ana@gmailc.com" -> "ana@gmail.com". Vacío si el email parece bien escrito.
const COMUNES = ["gmail.com", "hotmail.com", "outlook.com", "yahoo.com", "icloud.com"];
const VALIDOS = ["mail.com", "ymail.com", "email.com"];
function distancia(a: string, b: string) {
  let fila = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const nueva = [i];
    for (let j = 1; j <= b.length; j++) nueva[j] = Math.min(fila[j] + 1, nueva[j - 1] + 1, fila[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    fila = nueva;
  }
  return fila[b.length];
}
export function sugerirEmail(email = "") {
  const [usuario, dominio] = email.trim().toLowerCase().split("@");
  if (!usuario || !dominio || COMUNES.includes(dominio) || VALIDOS.includes(dominio)) return "";
  const bien = COMUNES.find((c) => distancia(dominio, c) <= 2);
  return bien ? `${usuario}@${bien}` : "";
}
