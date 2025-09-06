// src/lib/img-url.ts
export function safeImageUrl(u?: string) {
  if (!u) return "";
  // força HTTPS (alguns CDNs bloqueiam http no Android)
  const https = u.replace(/^http:\/\//i, "https://");

  // buster simples p/ quebrar cache do Android/WebView sem proxy
  const sep = https.includes("?") ? "&" : "?";
  return `${https}${sep}v=${Date.now() % 1_000_000}`; // pequeno buster por sessão
}
