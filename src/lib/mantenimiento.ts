/**
 * Modo mantenimiento de la tienda.
 *
 * Con EN_MANTENIMIENTO en true nadie puede entrar ni comprar: todas las páginas (también /admin) y
 * las funciones del servidor responden el cartel. No se borra nada: para volver a abrir la tienda
 * se pone en false y se publica.
 *
 * Siguen andando a propósito (ver src/server.ts):
 * - /api/mp-webhook: avisos de Mercado Pago de pedidos que ya estaban en curso.
 * - /api/img: fotos que usan los correos y el bot de WhatsApp.
 * - CONFIG_PUBLICA: el bot de WhatsApp busca en los .js de la página la clave PÚBLICA de Supabase
 *   (la misma que ya viaja en el código del navegador) para leer el catálogo y la calculadora.
 */
export const EN_MANTENIMIENTO = true;

export const CONFIG_PUBLICA = "/api/config-publica.js";

export function respuestaConfigPublica(clave: string | undefined): Response {
  return new Response(`export const clavePublica = ${JSON.stringify(clave ?? "")};\n`, {
    headers: {
      "content-type": "text/javascript; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });
}

/** 503 + Retry-After: le avisa a Google que el cierre es temporal. */
export function respuestaMantenimiento(): Response {
  return new Response(
    `<!doctype html>
<html lang="es-AR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Te importamos — En mantenimiento</title>
    <link rel="icon" href="/favicon.ico" />
    <style>
      body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; box-sizing: border-box; background: #fff; color: #111; font: 18px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; text-align: center; }
      img { width: 96px; height: 96px; border-radius: 50%; object-fit: cover; }
      h1 { font-size: clamp(28px, 6vw, 42px); line-height: 1.15; margin: 24px 0 12px; }
      p { margin: 0; color: #555; }
    </style>
  </head>
  <body data-href="${CONFIG_PUBLICA}">
    <main>
      <img src="/businessicon.jpg" alt="Te importamos" />
      <h1>Estamos en mantenimiento</h1>
      <p>La página no está disponible por el momento.</p>
    </main>
  </body>
</html>`,
    {
      status: 503,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "retry-after": "86400",
      },
    },
  );
}
