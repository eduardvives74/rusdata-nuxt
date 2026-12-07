import fs from "fs";
import path from "path";

// Sin SVG: se serviría desde nuestro dominio y puede llevar scripts
const EXTENSIONES: Record<string, string> = {
  "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif", "image/avif": ".avif",
};
const MAX_BYTES = 15 * 1024 * 1024;

// Descarga una URL externa a public/uploads/AAAA/M/ (mismo destino que /api/upload/archivo)
export async function descargarImagen(url: string, nombreBase: string) {
  if (!/^https?:\/\//i.test(url)) throw new Error("URL no válida");
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36" },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const mimetype = (res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  const ext = EXTENSIONES[mimetype];
  if (!ext) throw new Error(`tipo no permitido (${mimetype || "desconocido"})`);
  const buffer = Buffer.from(await res.arrayBuffer());
  if (buffer.length > MAX_BYTES) throw new Error("imagen mayor a 15 MB");

  const fecha = new Date();
  const anio = `${fecha.getFullYear()}`;
  const mes = `${fecha.getMonth() + 1}`;
  const dir = path.join("public", "uploads", anio, mes);
  await fs.promises.mkdir(dir, { recursive: true });
  await fs.promises.writeFile(path.join(dir, `${nombreBase}${ext}`), buffer);

  return { name: nombreBase, mimetype, size: buffer.length, url: `/archivos/${anio}/${mes}/${nombreBase}${ext}` };
}

// URLs http(s) se descargan; rutas locales (/archivos/...) se dejan igual. Las que fallan se omiten con aviso.
export async function procesarImagenes(urls: string[], slug: string, avisos: string[]) {
  const imagenes: any[] = [];
  for (const url of urls) {
    // Ruta local ya subida (/archivos/...): se deja igual
    if (url.startsWith("/") && !url.startsWith("//")) {
      imagenes.push({ url, name: url.split("/").pop() });
      continue;
    }
    try {
      imagenes.push(await descargarImagen(url, `${slug}-${imagenes.length + 1}`));
    } catch (e) {
      avisos.push(`${slug}: imagen omitida ${url} (${e instanceof Error ? e.message : "error"})`);
    }
  }
  return imagenes;
}

