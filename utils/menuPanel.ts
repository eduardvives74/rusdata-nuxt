// Única fuente de verdad del menú del panel. NavBar, middleware y el gestor de
// tipos de usuario leen de aquí. Cada item tiene una clave `permiso`.
export interface MenuItem {
  label: string
  to: string
  icon: string
  permiso: string
}
export interface MenuGrupo {
  titulo: string
  items: MenuItem[]
}

export const menuPanel: MenuGrupo[] = [
  {
    titulo: 'Inicio',
    items: [
      { label: 'Dashboard', to: '/panel', icon: 'fa-solid fa-gauge-high', permiso: 'dashboard' },
    ],
  },
  {
    titulo: 'Pedidos',
    items: [
      { label: 'Lista de Pedidos', to: '/panel/pedidos/', icon: 'fa-solid fa-boxes', permiso: 'pedidos' },
    ],
  },
  {
    titulo: 'Productos',
    items: [
      { label: 'Lista de Productos', to: '/panel/productos/', icon: 'fa-solid fa-boxes', permiso: 'productos.lista' },
      { label: 'Crear Producto', to: '/panel/productos/crear-producto', icon: 'fa-solid fa-circle-plus', permiso: 'productos.crear' },
      { label: 'Categorías', to: '/panel/productos/categorias-productos', icon: 'fa-regular fa-list', permiso: 'productos.categorias' },
      { label: 'Organizar', to: '/panel/productos/organizar', icon: 'fa-solid fa-layer-group', permiso: 'productos.organizar' },
      { label: 'Etiquetas', to: '/panel/productos/etiquetas-productos', icon: 'fa-solid fa-tag', permiso: 'productos.etiquetas' },
      { label: 'Atributos', to: '/panel/productos/atributos-productos', icon: 'fa-solid fa-wand-magic-sparkles', permiso: 'productos.atributos' },
      { label: 'Valoraciones', to: '/panel/valoraciones', icon: 'fa-solid fa-star', permiso: 'productos.valoraciones' },
    ],
  },
  {
    titulo: 'Stock',
    items: [
      { label: 'Ingresos de Stock', to: '/panel/stock', icon: 'fa-solid fa-warehouse', permiso: 'stock.lista' },
      { label: 'Nuevo Ingreso', to: '/panel/stock/crear-ingreso', icon: 'fa-solid fa-truck-ramp-box', permiso: 'stock.crear' },
      { label: 'Reportes Stock', to: '/panel/stock/reportes', icon: 'fa-solid fa-chart-pie', permiso: 'stock.reportes' },
    ],
  },
  {
    titulo: 'Cotizaciones',
    items: [
      { label: 'Lista de Cotizaciones', to: '/panel/cotizacion', icon: 'fas fa-clipboard-list', permiso: 'cotizacion.lista' },
      { label: 'Crear Cotización', to: '/panel/cotizacion/crear-cotizacion', icon: 'fas fa-scroll', permiso: 'cotizacion.crear' },
    ],
  },
  {
    titulo: 'Configuración',
    items: [
      { label: 'Configuración', to: '/panel/configuracion', icon: 'fa-solid fa-gear', permiso: 'config.general' },
      { label: 'Slider Principal', to: '/panel/configuracion/slider-principal', icon: 'fa-solid fa-image', permiso: 'config.slider' },
      { label: 'Rótulo Guía', to: '/panel/configuracion/rotulo-guia', icon: 'fa-solid fa-box', permiso: 'config.rotulo' },
      { label: 'Páginas', to: '/panel/page-builder', icon: 'fa-solid fa-page', permiso: 'config.paginas' },
    ],
  },
  {
    titulo: 'Usuarios',
    items: [
      { label: 'Usuarios', to: '/panel/usuarios', icon: 'fa fa-user', permiso: 'usuarios.lista' },
      { label: 'Crear Usuario', to: '/panel/usuarios/crear-usuario', icon: 'fa fa-user-plus', permiso: 'usuarios.crear' },
      { label: 'Tipos de Usuario', to: '/panel/roles', icon: 'fa fa-users-cog', permiso: 'usuarios.tipos' },
    ],
  },
  {
    titulo: 'Auditoría',
    items: [
      { label: 'Actividad de Usuarios', to: '/panel/actividad', icon: 'fa fa-clock-rotate-left', permiso: 'actividad' },
    ],
  },
]

// Lista plana de permisos para pintar los checkboxes del gestor de tipos.
export const permisosDisponibles = () =>
  menuPanel.flatMap(g => g.items.map(i => ({ permiso: i.permiso, label: i.label, grupo: g.titulo })))

const normaliza = (p: string) => (p !== '/' && p.endsWith('/') ? p.slice(0, -1) : p).toLowerCase()

// Permiso exigido por una ruta: item de menú cuyo `to` sea el prefijo más largo.
// La raíz '/panel' (Dashboard) solo hace match exacto, para no capturar sub-rutas
// no mapeadas. null => ruta sin permiso asociado -> se permite.
export const permisoDeRuta = (path: string): string | null => {
  const ruta = normaliza(path)
  let mejor: { permiso: string; len: number } | null = null
  for (const g of menuPanel) {
    for (const i of g.items) {
      const to = normaliza(i.to)
      const esRaiz = to === '/panel'
      if (ruta === to || (!esRaiz && ruta.startsWith(to + '/'))) {
        if (!mejor || to.length > mejor.len) mejor = { permiso: i.permiso, len: to.length }
      }
    }
  }
  return mejor ? mejor.permiso : null
}

// Primera ruta del menú a la que el usuario tiene acceso (en orden de menú).
export const primeraRutaDisponible = (user: any): string | null => {
  for (const g of menuPanel) {
    for (const i of g.items) {
      if (puedeVer(user, i.permiso)) return i.to
    }
  }
  return null
}

// Permisos efectivos del usuario. '*' = todos. Cookies legacy sin `permisos`
// caen a su comportamiento previo (SU/admin todo, resto nada).
export const getPermisos = (user: any): string[] => {
  if (!user) return []
  if (Array.isArray(user.permisos)) return user.permisos
  if (user.tipo === 'SU' || user.tipo === 'admin') return ['*']
  return []
}

export const puedeVer = (user: any, permiso: string | null): boolean => {
  const p = getPermisos(user)
  if (p.includes('*')) return true
  if (!permiso) return true
  return p.includes(permiso)
}
