import { describe, expect, it } from "vitest";

import server from "../server";
import { CONFIG_PUBLICA, EN_MANTENIMIENTO } from "./mantenimiento";

const pedir = (ruta: string, init?: RequestInit) =>
  server.fetch(new Request(`https://tienda.test${ruta}`, init), {}, {});

describe.runIf(EN_MANTENIMIENTO)("modo mantenimiento", () => {
  it.each(["/", "/catalogo", "/producto/1", "/carrito", "/auth", "/admin", "/calculadora"])(
    "%s muestra el cartel",
    async (ruta) => {
      const r = await pedir(ruta);
      expect(r.status).toBe(503);
      expect(await r.text()).toContain("Estamos en mantenimiento");
    },
  );

  it("no deja usar las funciones del servidor (comprar, entrar al admin)", async () => {
    const r = await pedir("/_serverFn/cualquiera", { method: "POST", body: "{}" });
    expect(r.status).toBe(503);
  });

  it("los avisos de Mercado Pago siguen entrando", async () => {
    const r = await pedir("/api/mp-webhook", { method: "POST", body: "{}" });
    expect(r.status).toBe(200);
  });

  it("el bot encuentra la configuración pública igual que antes", async () => {
    const html = await (await pedir("/catalogo")).text();
    const links = [...html.matchAll(/(?:src|href)="([^"]+\.js)"/g)].map((m) => m[1]);
    expect(links).toEqual([CONFIG_PUBLICA]);
    const r = await pedir(CONFIG_PUBLICA);
    expect(r.status).toBe(200);
    expect(await r.text()).toContain("clavePublica");
  });
});
