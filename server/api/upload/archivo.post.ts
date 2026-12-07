import { readFiles } from 'h3-formidable';
import fs from "fs";
import path from "path";

const slugConverter = (slug:string) => {
  slug = slug.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  slug = slug.replace(/^\s+|\s+$/gm, "");
  slug = slug.replace(/[^-A-Za-z0-9]+/g, "-").toLowerCase();
  return slug;
}

export default defineEventHandler(async (event) => {
  try {
    const { files : { archivos } } = await readFiles(event);
    const date = new Date()
    const archivos_subidos : any = []

    archivos.forEach((archivo : any) => {
      const fileExtension = path.extname(archivo.originalFilename);
      let fileName = path.basename(archivo.originalFilename, fileExtension)
      fileName = slugConverter(fileName)

      let newPath = `${ path.join("public", "uploads", `${date.getFullYear()}`, `${ date.getMonth() + 1 }`, `${fileName}${ fileExtension }`) }`;
      const checkPath = `${ path.join("public", "uploads", `${date.getFullYear()}` , `${ date.getMonth() + 1 }`) }`
      if (!fs.existsSync(checkPath)) {
        fs.mkdirSync(checkPath, { recursive: true })
      }

      fs.copyFileSync(archivo.filepath, newPath);

      archivos_subidos.push({
        name: fileName,
        mimetype: archivo.mimetype,
        size: archivo.size,
        url: `/archivos/${ date.getFullYear() }/${ date.getMonth() + 1 }/${fileName}${ fileExtension }`
      })
    });
    
    return {
      success: true,
      message: 'Archivo subido con exito',
      archivos_subidos
    }
    
  } catch (err) {
    console.error(err)
    event.res.statusCode = 500;
    return {
      code: "ERROR",
      message: "Algo ha salido mal.",
      error: err
    };
  }
});
