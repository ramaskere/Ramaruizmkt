// Recibe los formularios de /aplicar, /mentoria y /guia y lo guarda como lead en el panel (datos.enc.json de panel-ramamkr),
// con el mismo cifrado que usa el panel. Variables en Vercel (las carga Rama): DATA_PASS, PANEL_GITHUB_TOKEN.
const REPO = process.env.PANEL_REPO || "ramaskere/panel-ramamkr";
const FILE = `https://api.github.com/repos/${REPO}/contents/datos.enc.json`;

const enc = new TextEncoder();
const dec = new TextDecoder();
const b64 = (u: Uint8Array | ArrayBuffer) => Buffer.from(u instanceof ArrayBuffer ? new Uint8Array(u) : u).toString("base64");
const unb64 = (s: string) => new Uint8Array(Buffer.from(s, "base64"));

async function key(pass: string, salt: Uint8Array) {
  const base = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt as BufferSource, iterations: 250000, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

const txt = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  const { DATA_PASS, PANEL_GITHUB_TOKEN } = process.env;
  if (!DATA_PASS || !PANEL_GITHUB_TOKEN) return Response.json({ error: "config" }, { status: 500 });

  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return Response.json({ error: "datos" }, { status: 400 });
  }
  if (txt(b.empresa, 10)) return Response.json({ ok: true, nivel: "ebook" }); // trampa para bots

  const nombre = txt(b.nombre, 80);
  const ig = txt(b.instagram, 60).replace(/^@/, "");
  const instagram = ig && "@" + ig;
  const whatsapp = txt(b.whatsapp, 30);
  // La asesoría no pide Instagram: pide email.
  if (!nombre || !whatsapp || !(b.oferta === "mentoria" ? txt(b.email, 120) : instagram)) return Response.json({ error: "faltan datos" }, { status: 400 });

  const facturacion = txt(b.facturacion, 40);
  const inversion = txt(b.inversion, 40);
  const tipo = txt(b.tipo, 60);
  // Servicio: ya vende, factura +US$1K y puede invertir +US$300 en ads. Mentoría: tiene o está por lanzar su producto. Ebook: el resto.
  const propio = tipo === "Tengo mi propio infoproducto";
  const oferta = txt(b.oferta, 20);
  const nivel = oferta === "mentoria" || oferta === "ebook"
    ? oferta
    : propio && !inversion.startsWith("Menos") && !facturacion.startsWith("Menos")
    ? "servicio"
    : propio || tipo === "Estoy por lanzar"
      ? "mentoria"
      : "ebook";
  const calificado = nivel === "servicio";

  // Origen: ?o=post:ID | rec:ID | camp:ID se conecta con el panel. Cualquier otra cosa queda en notas.
  const o = txt(b.o, 120);
  const origen = /^(post|rec|camp):[\w.-]+$/.test(o) ? o : "directo";
  const rastro = [o && origen === "directo" ? `o=${o}` : "", ...["utm_source", "utm_campaign", "utm_content"].map((k) => (txt(b[k], 80) ? `${k}=${txt(b[k], 80)}` : ""))]
    .filter(Boolean)
    .join(" · ");

  const fecha = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10); // UTC-3
  const id = "dx" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const lead = {
    nombre,
    usuario: instagram,
    fecha,
    origen,
    etapa: "nuevo",
    agendado: false,
    fuente: `landing-${oferta || "servicio"}`,
    calificado,
    nivel,
    notas: [
      oferta === "mentoria"
        ? "LANDING ASESORÍA GRATIS · pidió llamada"
        : oferta === "ebook"
          ? "LANDING GUÍA US$1 · fue al pago"
          : `APLICACIÓN · ${nivel === "servicio" ? "CALIFICADO SERVICIO" : nivel === "mentoria" ? "DERIVADO A MENTORÍA" : "DERIVADO A GUÍA"}`,
      `WhatsApp: ${whatsapp}`,
      `Email: ${txt(b.email, 120)}`,
      `Perfil: ${tipo}`,
      `Vende: ${[txt(b.productos, 120), txt(b.producto, 500)].filter(Boolean).join(". ")}`,
      `Precio: ${txt(b.precio, 40)} · Cliente se queda: ${txt(b.duracion, 30)}`,
      [facturacion && `Factura: ${facturacion}`, txt(b.ads, 60) && `Ads: ${txt(b.ads, 60)}`].filter(Boolean).join(" · "),
      `Lo que lo frena: ${txt(b.freno, 60)}`,
      `Puede invertir en ads: ${inversion}`,
      `Quiere resolver: ${txt(b.duda, 500)}`,
      `Meta 90 días: ${txt(b.meta, 500)}`,
      txt(b.web, 200) ? `Web: ${txt(b.web, 200)}` : "",
      rastro ? `Rastreo: ${rastro}` : "",
    ]
      .filter((l) => l && !/:\s*$/.test(l)) // saca las líneas sin respuesta
      .join("\n"),
  };

  const headers = { Accept: "application/vnd.github+json", Authorization: "Bearer " + PANEL_GITHUB_TOKEN };
  for (let intento = 0; intento < 4; intento++) {
    const r = await fetch(`${FILE}?t=${Date.now()}`, { headers, cache: "no-store" });
    if (!r.ok) return Response.json({ error: "lectura" }, { status: 502 });
    const j = await r.json();
    const f = JSON.parse(Buffer.from(j.content, "base64").toString("utf8"));
    const salt = unb64(f.salt);
    const k = await key(DATA_PASS, salt);
    let data: Record<string, Record<string, unknown>>;
    try {
      data = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(f.iv) as BufferSource }, k, unb64(f.ct) as BufferSource)));
    } catch {
      return Response.json({ error: "clave" }, { status: 500 });
    }
    data.leads ||= {};
    data.leads[id] = lead;
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, enc.encode(JSON.stringify(data)));
    const contenido = JSON.stringify({ v: f.v ?? 1, salt: b64(salt), iv: b64(iv), ct: b64(ct) });
    const w = await fetch(FILE, {
      method: "PUT",
      headers,
      body: JSON.stringify({ message: "Nuevo lead (formulario)", content: Buffer.from(contenido).toString("base64"), sha: j.sha }),
    });
    if (w.ok) return Response.json({ ok: true, nivel });
    if (w.status !== 409 && w.status !== 422) return Response.json({ error: "guardado" }, { status: 502 });
    await new Promise((res) => setTimeout(res, 400 + Math.random() * 600));
  }
  return Response.json({ error: "conflicto" }, { status: 503 });
}
