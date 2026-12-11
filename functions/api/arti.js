import { handleArti } from '../../server/arti.mjs';

export function onRequest({ request, env }) {
  return handleArti(request, env);
}
