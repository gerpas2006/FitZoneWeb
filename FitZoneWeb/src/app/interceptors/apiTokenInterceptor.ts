import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { UsuarioService } from '../service/usuario.service';

/**
 * Interceptor HTTP que añade el token JWT a todas las peticiones a la API.
 *
 * - No añade el token al login ni a los endpoints públicos (planes, actividades disponibles y próximas actividades).
 * - Si la API responde 401 (token caducado o no válido) cierra la sesión y lleva al login.
 */
export const apiTokenInterceptor: HttpInterceptorFn = (request, next) => {
	const usuarioService = inject(UsuarioService);
	const router = inject(Router);
	const token = usuarioService.getToken();
	const isLogin = request.url.endsWith('/auth/login');
	const isPublicPlanList = request.method === 'GET' && request.url.endsWith('/api/v1/plan/lista/planes');
	const isPublicActivitySearch = request.method === 'GET' && (
		request.url.endsWith('/api/v1/actividad/disponibles') || request.url.endsWith('/api/v1/actividad/proximas')
	);

	// Las peticiones son inmutables: para añadir la cabecera hay que clonarla
	const peticion = !token || isLogin || isPublicPlanList || isPublicActivitySearch
		? request
		: request.clone({
			setHeaders: {
				Authorization: `Bearer ${token}`,
			},
		});

	return next(peticion).pipe(
		catchError((error: unknown) => {
			// Token caducado o no válido: se cierra la sesión y se vuelve al login
			if (error instanceof HttpErrorResponse && error.status === 401 && token && !isLogin) {
				usuarioService.logout();
				void router.navigate(['/login']);
			}
			return throwError(() => error);
		}),
	);
};
