import { readFiles } from 'h3-formidable';
import fs from "fs";
import path from "path";
import axios from 'axios';
import  * as csv from "fast-csv"

import { addNumberToEnd, slugConverter, removeDuplicates } from "~~/server/utils/functions";
import { 
  producto as productoDB,
  atributoProducto as atributoDB,
  itemAtributoProducto as itemAtributoDB,
  categoriaProducto as categoriaDB,
  etiquetaProducto as etiquetaDB 
} from "~~/server/dbModels";

const fsPromises = fs.promises;

export default defineEventHandler(async (event) => {

  try {
    const { files : { archivos } } = await readFiles(event);

    //* VALIDAR QUE SEA CSV
    if (archivos[0].mimetype !== 'text/csv') {
      return {
        error: true,
        message: "Debe subir un archivo CSV.",
      }
    }

    //* SUBIR CSV AL SERVIDOR
    const date = new Date()
    const archivos_subidos : any = []

    const fileExtension = path.extname(archivos[0].originalFilename);
    let fileName : String = path.basename(archivos[0].originalFilename, fileExtension)
    fileName = slugConverter(fileName)

    let csvFile = `${ path.join("public", "uploads", `${date.getFullYear()}`, `${ date.getMonth() + 1 }`, `${fileName}${ fileExtension }`) }`;
    const checkPath = `${ path.join("public", "uploads", `${date.getFullYear()}` , `${ date.getMonth() + 1 }`) }`
    if (!fs.existsSync(checkPath)) {
      fs.mkdirSync(checkPath, { recursive: true })
    }

    fs.copyFileSync(archivos[0].filepath, csvFile);

    const result : any = []
    let filasProcesadas = 0

    const process = await fs.createReadStream(csvFile)
    .pipe(csv.parse({ headers: true }))
    .on('error', function (error) {
      return {
        success: false,
        message: error,
      }
    }).on('data', (row : any) => {

      let imagesProcesed : any = []
        if ( row.images !== undefined && row.images !== null &&  row.images !== '') {
          const rowImagen = row.images.split('| ')
          rowImagen.forEach( (imagen : any) => {
            const proceced = imagen.split(' ! ')
            const img = proceced[0]
            const titulo =  proceced[2] !== undefined ? proceced[2].split(" : ")[1] : ''
            imagesProcesed.push({
              url: img,
              titulo
            })
          }) 
        } else {
          imagesProcesed = ''
        }

        const rowCategorias = row['tax:product_cat'] !== '' ? row['tax:product_cat'].split('|') : []
        const categorias : any = []

        const rowEtiquetas : any = row['tax:product_tag'] !== '' ? row['tax:product_tag'].split('|') : []
        const etiquetas : any = []

        rowCategorias.forEach( (categoria : any) => {
          const arrCategoria = categoria.split(' > ')
          let categoriaPadre = ''
          arrCategoria.forEach((cat : any) => {
            if (categoriaPadre === '') {
              categoriaPadre = cat
              categorias.push( {
                categoria: cat
              })
            } else {
              categorias.push({
                categoria: cat,
                categoriaPadre
              })
              categoriaPadre = cat
            }
          });
        })

        rowEtiquetas.forEach( (etiqueta : any) => {
          etiquetas.push({
            nombre: etiqueta,
            slug: slugConverter(etiqueta) ,
            descripcion: '',
            miniatura: ''
          })
        })
        row.images = imagesProcesed
        row.categorias = removeDuplicates(categorias, 'categoria')
        row.etiquetas = etiquetas
        result.push(row)
    }).on('end', async (rowCount : any) => {
      fs.unlinkSync(csvFile) //* Eliminar csv
      
      for (let producto of result) {
        // * BLOQUE PARA CARGAR MARCAS
        const attrMarca : any = []
        if (producto['attribute:pa_brand'] !== undefined && producto['attribute:pa_brand'] !== '') {
          const paMarca = producto['attribute:pa_brand']
          const atributoMarca = await atributoDB.findOne({nombre: 'Marca'})

          let marcaData
          if (atributoMarca === null) {
            const insertAtributo : any = await atributoDB.create({
              nombre: 'Marca',
              slug: slugConverter('Marca')
            })
            const insertedAttr : any = await atributoDB.findOne({_id: insertAtributo._id})
            marcaData = insertedAttr
          } else {
            marcaData = atributoMarca
          }

          const marcaConsulta = await itemAtributoDB.findOne({nombre: paMarca})
          if (marcaConsulta === null) {
            const insertMarca : any = await itemAtributoDB.create({
              nombre: paMarca,
              slug: slugConverter(paMarca),
              atributoID: marcaData._id
            })
            attrMarca.push({
              ...marcaData._doc,
              items: [insertMarca]
            })
          } else {
            attrMarca.push({
              ...marcaData._doc,
              items: [marcaConsulta]
            })
          }
        }
        
        // * BLOQUE PARA CARGAR CATEGORIAS
        const categoria = []
        for (const cat of producto.categorias) {
          const categoriaQuery : any = await categoriaDB.findOne({nombre: cat.categoria})

          if (categoriaQuery === null) {

            let categoriaPadre = null
            if (cat.categoriaPadre !== undefined) {
              categoriaPadre =  await categoriaDB.findOne({nombre: cat.categoriaPadre})
            }

            const newCategoria = {
              nombre: cat.categoria,
              slug: slugConverter(cat.categoria),
              descripcion: '',
              miniatura: '',
              categoriaPadre
            }

            const insertCat : any = await categoriaDB.create(newCategoria)

            categoria.push({
              ...insertCat._doc
            })

          } else {
            categoria.push({
              ...categoriaQuery._doc
            })
          }
        }

        const etiquetas = []
        for (const etiqueta of producto.etiquetas) {

          const etiquetaQuery : any = await etiquetaDB.findOne({nombre: etiqueta.nombre})

          if (etiquetaQuery === null) {

            const newCategoria = {
              nombre: etiqueta.nombre,
              slug: etiqueta.slug,
              descripcion: '',
              miniatura: '',
            }

            const insertCat : any = await etiquetaDB.create(newCategoria)
          
            etiquetas.push({
              ...insertCat._doc
            })

          } else {
            etiquetas.push({
              ...etiquetaQuery._doc
            })
          }
        }
        
        // * DESCARGAR IMAGENES AL SERVIDOR
        let imagenesProducto : any = []
        if (producto.images !== '') {

          for (const imagen of producto.images) {

            var productImageName = imagen.url.substring(imagen.url.lastIndexOf('/')+1);
            const response = await axios.get(imagen.url, { responseType: 'arraybuffer' });

            fs.writeFile(`${ path.join("public", "uploads", `${date.getFullYear()}`, `${ date.getMonth() + 1 }`) + `/${productImageName}` }`, response.data, (err) => {
              if (err) throw err;
              console.log('Image downloaded successfully!');
            });

            imagenesProducto.push({
              url: `/archivos/${ date.getFullYear() }/${ date.getMonth() + 1 }/${productImageName}`,
              name: productImageName
            })
          }
        } else {
          imagenesProducto = ''
        }

        // * INSERTAR PRODUCTOS
        const galeriaImagenes = [...imagenesProducto];
        galeriaImagenes.shift()

        const newProducto = {
          codigo_interno: producto.ID,
          nombre: producto.post_title,
          slug: producto.post_name,
          sku: producto.sku,
          precio_regular: producto.regular_price,
          precio_oferta: producto.sale_price !== '' ? producto.sale_price : 0,
          descripcion_larga: producto.post_content,
          descripcion_corta: producto.post_excerpt,
          imagenPrincipal: imagenesProducto[0],
          galeriaImagenes: galeriaImagenes,
          categorias: categoria,
          etiquetas,
          gestionar_inventario: false,
          informacion_producto: {
            fabricante: '',
            oficial: '',
          },
          inventario: {
            estado_inventario: { title: 'Hay Existencia'},
            cantidad_producto: 0,
            permitir_reservas: { title: 'No permitir' },
            umbral_pocos_productos: 2
          },
          envio: {
            peso: 0,
            dimensiones: {
              longitud: 0,
              anchura: 0,
              altura: 0
            }
          },
          ventas_dirigidas: [],
          ventas_cruzadas: [],
          atributos: attrMarca,
          creadoEn: producto.post_date !== undefined ? new Date(producto.post_date) : new Date()
        }

        const insertProducto = await productoDB.create(newProducto)
        producto = {
          ...producto,
          insertProducto
        }
      }

      return {
        success: true,
        message: `Precesadas ${rowCount} filas`,
        rows: result
      }
    })

    return {
      success: true,
      message: `Precesadas ${filasProcesadas} filas`,
      process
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
})