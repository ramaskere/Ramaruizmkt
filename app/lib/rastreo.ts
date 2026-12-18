// Lee el origen del link (?o=post:ID|rec:ID|camp:ID y utm_*) para mandarlo con el lead.
export function rastreo() {
  const q = new URLSearchParams(window.location.search);
  return {
    o: q.get("o") || "",
    utm_source: q.get("utm_source") || "",
    utm_campaign: q.get("utm_campaign") || "",
    utm_content: q.get("utm_content") || "",
  };
}

// Arma el link a otra landing conservando el origen. ya=1: la persona ya dejó sus datos.
export function siguienteLanding(path: string, ya = true) {
  const q = new URLSearchParams(window.location.search);
  if (ya) q.set("ya", "1");
  return `${path}?${q.toString()}`;
}
