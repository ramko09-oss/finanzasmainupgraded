import { fileURLToPath } from 'node:url';
/** La aplicación Next reutiliza el frontend y la API existentes. */
export default {
  poweredByHeader:false,
  outputFileTracingRoot:fileURLToPath(new URL('.',import.meta.url)),
  distDir:process.env.NODE_ENV==='development'?'.next-dev':'.next',
  async redirects(){return [{source:'/react/:path*',destination:'/finanzas',permanent:true}];},
  async rewrites(){return [{source:'/api/:path*',destination:'http://127.0.0.1:3001/api/:path*'}];}
};
