/**
 * La sincronización en la nube requiere el backend (Express + tRPC + MySQL).
 * En el despliegue estático (Netlify) está desactivada y la app funciona
 * 100 % local. Para volver a activarla: VITE_ENABLE_CLOUD=true.
 */
export const CLOUD_ENABLED = import.meta.env.VITE_ENABLE_CLOUD === "true";
