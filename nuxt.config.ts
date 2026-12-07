const isApp = process.env.BUILD_TARGET === 'app';
const isDemo = process.env.RUSDATA_DEMO === 'true';
const siteUrl = process.env.BASE_URL || 'http://localhost:3010';
const siteName = 'Rusdata';
const description = 'Proveedor global de productos TI. Equipos, suministros de impresión y soluciones para empresas.';

export default defineNuxtConfig({
  devtools: { enabled: false },
  ssr: !isApp,
  router: isApp ? { options: { hashMode: true } } : {},

  app: {
    head: {
      htmlAttrs: { lang: 'es-PE' },
      charset: 'utf-8',
      viewport: isApp
        ? 'width=device-width, initial-scale=1, viewport-fit=cover'
        : 'width=device-width, initial-scale=1',
      title: 'Rusdata | Proveedor global de productos TI',
      meta: [
        { name: 'description', content: description },
        { property: 'og:locale', content: 'es_PE' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: siteName },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/rusdata-icon.svg' },
        { rel: 'stylesheet', href: '/fontawesome/css/all.min.css' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400..700&display=swap' },
      ],
    },
  },

  site: { url: siteUrl, name: siteName, description, defaultLocale: 'es' },
  seo: { redirectToCanonicalSiteUrl: !isDemo },
  routeRules: isApp ? {} : {
    '/xxx': { redirect: '/tienda' },
    ...(!isDemo ? { '/producto/**': { isr: true, headers: { 'Cache-Control': 's-maxage=60' } } } : {}),
  },
  nitro: {
    // Nuxt y Schema.org traen versiones distintas de Unhead. Empaquetarlas evita perder uno de los exports SSR en el trazado.
    externals: { inline: ['unhead', '@unhead/vue', '@unhead/schema-org'] },
    plugins: isApp ? [] : ['~/server/index.ts'],
  },
  hooks: {
    'pages:extend'(pages) {
      if (!isApp) return;
      const removePanelPages = (entries: typeof pages) => {
        for (let index = entries.length - 1; index >= 0; index--) {
          const page = entries[index];
          if (page.path.startsWith('/panel')) entries.splice(index, 1);
          else if (page.children?.length) removePanelPages(page.children);
        }
      };
      removePanelPages(pages);
    },
  },

  runtimeConfig: {
    envMode: process.env.ENVMODE,
    mongoUrl: process.env.MONGODBURL,
    mongoDb: process.env.MONGODDATABASE,
    encryptionKey: process.env.ENCRYPTION_KEY,
    sessionPassword: process.env.NUXT_SESSION_PASSWORD,
    rucKey: process.env.CONSULTA_RUC,
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT,
    SMTP_SECURE: process.env.SMTP_SECURE,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS,
    SMTP_FROM: process.env.SMTP_FROM,
    public: {
      apiBase: isApp ? siteUrl + '/api' : '/api',
      siteUrl,
      demo: isDemo,
      salesEmail: process.env.RUSDATA_SALES_EMAIL || '',
      salesWhatsApp: process.env.RUSDATA_SALES_WHATSAPP || '',
      gtm: { id: process.env.GA_ID },
      envMode: process.env.ENVMODE,
      facturacionURL: process.env.FAC_URL_PROD,
      facturacionURLDev: process.env.FAC_URL_DEV,
      isApp,
    },
    appConfig: { dir: process.cwd() },
  },

  css: ['~/assets/scss/styles.scss'],
  modules: [
    '@pinia/nuxt',
    '@nuxt/image',
    ...(isApp ? [] : ['nuxt-highcharts', '@i2d/nuxt-pdf-frame', 'nuxt-tiptap-editor']),
    '@nuxtjs/robots',
    '@nuxtjs/sitemap',
    '@nuxtjs/seo',
  ],

  ogImage: { enabled: !isApp && !isDemo },
  robots: {
    enabled: !isApp,
    ...(isDemo
      ? { disallow: ['/'] }
      : { allow: ['/'], disallow: ['/panel', '/api'], sitemap: siteUrl + '/sitemap.xml' }),
  },
  sitemap: {
    enabled: !isApp && !isDemo,
    urls: async () => {
      const { productos } = await $fetch<{ productos: { slug: string }[] }>('/api/productos');
      return productos.map(({ slug }) => '/producto/' + slug);
    },
  },

  devServer: { host: '0.0.0.0', port: 3000 },
  vite: {
    css: {
      preprocessorOptions: {
        scss: { additionalData: '@use "@/assets/scss/_variables.scss" as *;' },
      },
    },
  },
  alias: { types: '/<srcDir>/types' },
  image: {
    providers: {
      localProvider: {
        name: 'localProvider',
        provider: '~/providers/local-provider.ts',
        options: { baseURL: isApp ? siteUrl : '' },
      },
    },
  },
  tiptap: { prefix: 'Tiptap' },

  ignore: [
    'node_modules', 'dist', 'public/uploads',
    ...(isApp ? [] : ['plugins/back-button.client.ts', 'plugins/api-cache.client.ts']),
  ],
  compatibilityDate: '2024-09-23',
});
