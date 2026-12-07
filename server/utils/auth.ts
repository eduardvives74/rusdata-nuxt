import type { H3Event } from "h3";
import { users, rol } from "~~/server/dbModels";

// Sesión del servidor: cookie sellada (h3 useSession) que solo guarda el userId.
// La cookie `authData` del cliente es solo para pintar la UI; nunca se confía en ella.
export const sessionConfig = (maxAge?: number) => {
  const password = useRuntimeConfig().sessionPassword;
  if (!password || password.length < 32) {
    throw createError({ statusCode: 500, statusMessage: "NUXT_SESSION_PASSWORD no configurada (mín. 32 caracteres)" });
  }
  return {
    name: "rusdata-session",
    password,
    maxAge,
    cookie: {
      httpOnly: true,
      secure: process.env.ENVMODE === "PROD",
      sameSite: "lax" as const,
      path: "/",
    },
  };
};

// Permisos efectivos según el tipo del usuario (SU = todos).
export async function resolverPermisos(tipo: string): Promise<string[]> {
  if (tipo === "SU") return ["*"];
  const r: any = await rol.findOne({ nombre: tipo }).lean();
  if (r) return r.permisos || [];
  // Compat: admin legacy sin rol definido mantiene acceso total.
  return tipo === "admin" ? ["*"] : [];
}

// Usuario de la sesión, recargado de BD en cada petición: un cambio de rol o
// un borrado se aplica al instante. ponytail: 2 queries por request del panel,
// cachear por userId unos segundos si alguna vez pesa.
export async function getSessionUser(event: H3Event) {
  if (event.context.user !== undefined) return event.context.user;
  const session = await useSession(event, sessionConfig());
  const userId = session.data?.userId;
  let user = null;
  if (userId) {
    const u: any = await users.findById(userId).select("-pswd").lean();
    if (u) user = { ...u, permisos: await resolverPermisos(u.tipo) };
  }
  event.context.user = user;
  return user;
}

export const tienePermiso = (permisos: string[], requeridos?: string[]) => {
  if (permisos.includes("*")) return true;
  if (!requeridos) return permisos.length > 0; // cualquier usuario del panel
  // 'productos.' (acaba en punto) = cualquier permiso de ese grupo
  return permisos.some((p) => requeridos.some((r) => (r.endsWith(".") ? p.startsWith(r) : p === r)));
};

export async function requireUser(event: H3Event) {
  const user = await getSessionUser(event);
  if (!user) throw createError({ statusCode: 401, statusMessage: "No autenticado" });
  return user;
}

export async function requirePermiso(event: H3Event, requeridos?: string[]) {
  const user = await requireUser(event);
  if (!tienePermiso(user.permisos, requeridos)) {
    throw createError({ statusCode: 403, statusMessage: "Sin permiso" });
  }
  return user;
}
