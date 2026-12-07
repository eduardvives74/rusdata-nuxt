import HeroBlock from '~/components/ThemeBuilder/HeroBlock.vue'
import TextBlock from '~/components/ThemeBuilder/TextBlock.vue'
import ImageBlock from '~/components/ThemeBuilder/ImageBlock.vue'
import type { BlockDefinition } from '~/types/page-builder'

export const usePageBuilder = () => {
  const config = useRuntimeConfig()
  
  const componentMap: Record<string, any> = {
    HeroBlock,
    TextBlock,
    ImageBlock
  }

  const availableBlocks: BlockDefinition[] = [
    {
      type: 'HeroBlock',
      label: 'Hero Section',
      icon: '🎯',
      defaultProps: {
        title: 'Título del Hero',
        subtitle: 'Subtítulo',
        buttonText: 'Botón',
        buttonUrl: '',
        backgroundColor: '#f5f5f5',
        backgroundImage: []
      },
      fields: {
        title: {
          type: 'text',
          label: 'Título',
          placeholder: 'Ingrese el título'
        },
        subtitle: {
          type: 'textarea',
          label: 'Subtítulo',
          placeholder: 'Ingrese el subtítulo'
        },
        buttonText: {
          type: 'text',
          label: 'Texto del Botón',
          placeholder: 'Ej: Ver más'
        },
        buttonUrl: {
          type: 'url',
          label: 'URL del Botón',
          placeholder: 'https://ejemplo.com'
        },
        backgroundColor: {
          type: 'color',
          label: 'Color de Fondo'
        },
        backgroundImage: {
          type: 'image',
          label: 'Imagen de Fondo',
          apiBase: config.public.apiBase
        }
      }
    },
    {
      type: 'TextBlock',
      label: 'Bloque de Texto',
      icon: '📝',
      defaultProps: {
        content: '<p>Escribe tu contenido aquí</p>',
        alignment: 'left'
      },
      fields: {
        content: {
          type: 'richtext',
          label: 'Contenido'
        },
        alignment: {
          type: 'select',
          label: 'Alineación',
          options: [
            { label: 'Izquierda', value: 'left' },
            { label: 'Centro', value: 'center' },
            { label: 'Derecha', value: 'right' }
          ]
        }
      }
    },
    {
      type: 'ImageBlock',
      label: 'Galería de Imágenes',
      icon: '🖼️',
      defaultProps: {
        images: [],
        columns: 3
      },
      fields: {
        images: {
          type: 'gallery',
          label: 'Imágenes',
          multiple: true,
          apiBase: config.public.apiBase
        },
        columns: {
          type: 'number',
          label: 'Columnas',
          placeholder: '3'
        }
      }
    }
  ]

  const getComponent = (type: string) => {
    return componentMap[type] || 'div'
  }

  const getBlockDefinition = (type: string): BlockDefinition | undefined => {
    return availableBlocks.find(block => block.type === type)
  }

  return {
    availableBlocks,
    componentMap,
    getComponent,
    getBlockDefinition
  }
}