// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  devServer : {
    host : 'localhost',
    port : 3000,
  },
  ssr : false,
  pages : true,
  hooks : {
    'pages:extend'(pages) {
      const shorts = [
        { head : '/user', cut : '/user'.length },
      ];
      const taken = new Set(pages.map(page => page.path));

      for (const page of pages) {
        const rule = shorts.find(one => page.path === one.head || page.path.startsWith(`${one.head}/`));

        if (!rule) continue;

        const short = page.path.slice(rule.cut);

        if (!short || taken.has(short)) continue;

        page.alias = [ short ];
      }
    },
  },
  modules: [
    '@pinia/nuxt',
    'pinia-plugin-persistedstate/nuxt',
    '@ant-design-vue/nuxt',
  ],

  vite : {
    build : {
      cssTarget : [ 'chrome87', 'safari13.1', 'firefox78', 'edge88' ],
    },
  },
  runtimeConfig : {
    dbHost : '',
    dbPort : '5432',
    dbName : '',
    dbUser : '',
    dbPassword : '',
    sessionPassword : '',
    authUsers : '',
    uploadDir : '',
    public : {
      tinymceApiKey : '',
    },
  },
  nitro : {
    externals : {
      inline : [ 'sanitize-html', 'htmlparser2', 'domhandler', 'domutils', 'dom-serializer', 'domelementtype', 'entities' ],
    },
  },
  routeRules : {
    '/**' : {
      headers : {
        'X-Robots-Tag' : 'noindex, nofollow, noarchive, noimageindex, nosnippet',
      },
    },
  },
  css : [
    '~/assets/style/index.scss',
  ],
  app : {
    head : {
      charset: 'UTF-8',
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
      title: '정처기 기출노트',
      htmlAttrs: {
        lang: 'ko'
      },
      meta: [
        { name: 'robots', content: 'noindex, nofollow, noarchive, noimageindex, nosnippet' },
        { name: 'theme-color', content: '#0B2C66' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 38 38'%3E%3Crect width='38' height='38' rx='11' fill='%230B2C66'/%3E%3Cpath d='M11 19.5l5.2 5.2L27.5 13' stroke='%23fff' stroke-width='3.6' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E" },
      ],
    },
  },
})
