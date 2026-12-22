// Piezas compartidas de las landings de ofertas (/aplicar, /mentoria, /guia).
const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;

export function Pixel() {
  if (!PIXEL) return null;
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL.replace(/\D/g, "")}');fbq('track','PageView');`,
      }}
    />
  );
}

export function Barra({ cta }: { cta: string }) {
  return (
    <header className="ap-bar">
      <span className="ap-brand">Ramaruizmkt</span>
      <a href="#accion" className="btn btn-primary ap-bar-cta">
        {cta}
      </a>
    </header>
  );
}

export function Prueba({ texto, sub }: { texto: string; sub: string }) {
  return (
    <div className="ap-proof">
      <img src="/sobre-mi/rama-tino.jpg" alt="" />
      <span>
        <b>{texto}</b>
        <small>{sub}</small>
      </span>
    </div>
  );
}

export function Video({ src }: { src: string }) {
  if (!src) return null;
  return <video className="ap-video" src={src} controls playsInline preload="metadata" />;
}

export function CasoTino() {
  return (
    <article className="ap-case">
      <img src="/sobre-mi/rama-tino.jpg" alt="Rama Ruiz junto a Tino Mossu" />
      <div>
        <h3>Tino Mossu · U del Closer</h3>
        <p className="ap-case-n">
          +US$400.000 <small>facturados con ads en 18 meses</small>
        </p>
        <p className="ap-case-n">
          US$500.000 <small>por mes en los meses pico</small>
        </p>
        <p>
          Research de ángulos, creativos en video y campañas, todo desde el mismo lugar. El evergreen nunca se apagó y
          los lanzamientos se montaron arriba.
        </p>
      </div>
    </article>
  );
}

export function Lista({ items }: { items: { t: string; d: string }[] }) {
  return (
    <ol className="ap-steps">
      {items.map((p, i) => (
        <li key={p.t}>
          <span className="ap-n">{i + 1}</span>
          <h3>{p.t}</h3>
          <p>{p.d}</p>
        </li>
      ))}
    </ol>
  );
}

export function Preguntas({ items }: { items: { t: string; d: string }[] }) {
  return (
    <ul className="ap-steps ap-faq">
      {items.map((p) => (
        <li key={p.t}>
          <h3>{p.t}</h3>
          <p>{p.d}</p>
        </li>
      ))}
    </ul>
  );
}

export function Checks({ items }: { items: string[] }) {
  return (
    <ul className="ap-checks">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

export function Pie() {
  return <footer className="ap-foot">Ramaruizmkt · @ramaruiz.ads</footer>;
}
