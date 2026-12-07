
import { itemAtributoProducto } from "~~/server/dbModels"
import { producto } from "~~/server/dbModels"
import { atributoProducto } from "~~/server/dbModels"

export default defineEventHandler(async (event) => {
  try {
    const marcaAtributo: any = await atributoProducto.findOne({ slug: 'marca' })
    if (!marcaAtributo) {
      throw new Error('Marca attribute not found')
    }

    const brands = await itemAtributoProducto.find({
      atributoID: marcaAtributo._id.toString(),
      $or: [{ visible: true }, { visible: { $exists: false } }]
    }).lean()

    const brandsWithCategories = await Promise.all(
      brands.map(async (brand) => {
        const productsWithBrand = await producto.find({
          'atributos': {
            $elemMatch: {
              '_id': marcaAtributo._id,
              'items._id': brand._id
            }
          }
        }).lean()

        const categoriesSet = new Set()
        const allCategories : any = []

        productsWithBrand.forEach(product => {
          product.categorias.forEach((category : any) => {
            const isVisible = category.visible === true || category.visible === undefined
            if (isVisible) {
              const categoryKey = category._id.toString()
              if (!categoriesSet.has(categoryKey)) {
                categoriesSet.add(categoryKey)
                allCategories.push(category)
              }
            }
          })
        })

        function buildCategoryTree(categories : any) {
          const categoryMap = new Map()
          const rootCategories : any = []

          categories.forEach((category : any) => {
            categoryMap.set(category._id.toString(), {
              _id: category._id,
              nombre: category.nombre,
              slug: category.slug,
              descripcion: category.descripcion,
              miniatura: category.miniatura,
              childrens: []
            })
          })

          categories.forEach((category : any) => {
            const categoryNode = categoryMap.get(category._id.toString())
            
            if (category.categoriaPadre) {
              const parentId = typeof category.categoriaPadre === 'string' ? 
                category.categoriaPadre : 
                category.categoriaPadre._id.toString()
              
              const parentNode = categoryMap.get(parentId)
              if (parentNode) {
                parentNode.childrens.push(categoryNode)
              } else {
                rootCategories.push(categoryNode)
              }
            } else {
              rootCategories.push(categoryNode)
            }
          })

          return rootCategories
        }

        if (allCategories.length > 0) {
          return {
            _id: brand._id,
            nombre: brand.nombre,
            slug: brand.slug,
            atributoID: brand.atributoID,
            createdAt: brand.createdAt,
            updatedAt: brand.updatedAt,
            miniatura: brand.miniatura,
            categorias: buildCategoryTree(allCategories)
          }
        }
        return null
      })
    )

    const results = brandsWithCategories
      .filter(brand => brand !== null)
      .sort((a : any, b : any) => a.nombre.localeCompare(b.nombre))

    return results

  } catch (error) {
    console.error('Error fetching brands with categories:', error)
    throw createError({
      statusCode: 500,
      message: 'Error fetching brands with categories'
    })
  }
})