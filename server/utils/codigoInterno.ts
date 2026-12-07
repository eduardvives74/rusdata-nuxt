import { producto as productoDB } from "~~/server/dbModels";

// Código interno aleatorio (1-999999) que no exista ya en productos
export async function generarCodigoInterno(): Promise<string> {
  let codigo: string;
  do {
    codigo = String(Math.floor(Math.random() * 999999) + 1);
  } while (await productoDB.exists({ codigo_interno: codigo }));
  return codigo;
}
