import type { H3Event } from "h3";

// Anti-escalada en la gestión de usuarios y roles: quien no tiene '*' solo
// puede conceder (o tocar) permisos que él mismo tiene.

const TIPOS_RESERVADOS = ["SU", "admin"];

const prohibido = (statusMessage: string) => createError({ statusCode: 403, statusMessage });

const cubre = (actorPermisos: string[], permisos: string[]) =>
  actorPermisos.includes("*") || permisos.every((p) => actorPermisos.includes(p));

// Permisos de rol a conceder (crear/editar rol). Nombres reservados solo para '*'.
export async function assertPuedeConcederPermisos(event: H3Event, permisos: string[], nombreRol?: string) {
  const actor = await requireUser(event);
  if (actor.permisos.includes("*")) return;
  if (nombreRol && TIPOS_RESERVADOS.includes(nombreRol)) throw prohibido("No puedes gestionar ese tipo");
  if (!cubre(actor.permisos, permisos)) throw prohibido("No puedes conceder permisos que no tienes");
}

// Asignar `tipo` a un usuario (crear/editar usuario).
export async function assertPuedeAsignarTipo(event: H3Event, tipo: unknown) {
  if (tipo === undefined || tipo === null || tipo === "") return;
  if (typeof tipo !== "string") throw createError({ statusCode: 400, statusMessage: "Tipo inválido" });
  const actor = await requireUser(event);
  if (actor.permisos.includes("*")) return;
  if (TIPOS_RESERVADOS.includes(tipo)) throw prohibido("No puedes asignar ese tipo");
  if (!cubre(actor.permisos, await resolverPermisos(tipo))) throw prohibido("No puedes asignar un tipo con más permisos que los tuyos");
}

// Gestionar un usuario/rol existente cuyo tipo actual es `tipo` (SU, admin u otro con más permisos).
export async function assertPuedeGestionarTipo(event: H3Event, tipo: string | undefined) {
  const actor = await requireUser(event);
  if (actor.permisos.includes("*") || !tipo) return;
  if (!cubre(actor.permisos, await resolverPermisos(tipo))) throw prohibido("No puedes gestionar un usuario con más permisos que los tuyos");
}
