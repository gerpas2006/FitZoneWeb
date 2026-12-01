import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Páginas públicas: se pueden prerenderizar
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'inicio', renderMode: RenderMode.Prerender },
  { path: 'login', renderMode: RenderMode.Prerender },
  // Páginas protegidas: el guard necesita localStorage (token y roles),
  // por eso se renderizan en el navegador
  { path: '**', renderMode: RenderMode.Client },
];
