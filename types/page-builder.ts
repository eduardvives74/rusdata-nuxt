export interface ComponentBlock {
  id: string
  type: string
  props: Record<string, any>
  content?: string
  children?: ComponentBlock[]
  order: number
  layout?: LayoutConfig
}

export interface LayoutConfig {
  desktop: number
  tablet: number
  mobile: number
}

export interface Section {
  id: string
  columns: Column[]
  layout: LayoutConfig
  order: number
  props?: {
    backgroundColor?: string
    padding?: string
    margin?: string
  }
}

export interface Column {
  id: string
  blocks: ComponentBlock[]
  order: number
}

export interface PageTemplate {
  id: string
  name: string
  slug: string
  sections: Section[]
  status: 'draft' | 'published'
  createdAt: Date
  updatedAt: Date
}

export type FieldType = 
  | 'text' 
  | 'textarea' 
  | 'richtext' 
  | 'number' 
  | 'color' 
  | 'image' 
  | 'gallery' 
  | 'url' 
  | 'select'
  | 'toggle'
  | 'layout'

export interface FieldDefinition {
  type: FieldType
  label: string
  placeholder?: string
  options?: Array<{ label: string; value: any }>
  multiple?: boolean
  apiBase?: string
}

export interface BlockDefinition {
  type: string
  label: string
  icon: string
  defaultProps: Record<string, any>
  fields: Record<string, FieldDefinition>
}