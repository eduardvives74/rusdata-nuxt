import fs from "fs";
import path from "path";

export default defineEventHandler(async (event) => {
  const base : string = "public/uploads/";
  const anio : any = event?.context?.params?.anio
  const mes : any = event?.context?.params?.mes
  const fileName : any = event?.context?.params?.name
  const filePath = path.join(base, anio, mes , fileName);

  return sendStream(event, fs.createReadStream(filePath));
});