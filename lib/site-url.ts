/**
 * URL pública del sitio. En Vercel se usa el dominio de producción del proyecto
 * (cambia solo si se renombra el dominio). En local, el servidor de desarrollo.
 */
export function getSiteUrl(): URL {
  const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (productionHost) return new URL(`https://${productionHost}`);
  return new URL("http://localhost:3000");
}
