import { useAuth } from "@/_core/hooks/useAuth";
import { CLOUD_ENABLED } from "@/lib/cloud";

const INERT = { user: null, loading: false, error: null, isAuthenticated: false, refresh: () => undefined, logout: async () => undefined };

/**
 * En el despliegue estático no existe backend: devolvemos un estado inerte
 * sin lanzar ninguna petición. CLOUD_ENABLED es una constante de compilación,
 * así que el orden de los hooks nunca cambia entre renders.
 */
export function useCloudAuth() {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return CLOUD_ENABLED ? useAuth() : INERT;
}
