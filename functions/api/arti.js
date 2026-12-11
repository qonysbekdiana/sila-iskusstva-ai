import works from '../../web/works.json';
import { createArtiHandler } from '../../server/arti.mjs';

const handleArti = createArtiHandler(works);

export function onRequest({ request, env }) {
  return handleArti(request, env);
}
