import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { UsuarioService } from '../service/usuario.service';

export const apiTokenInterceptor: HttpInterceptorFn = (request, next) => {
	const token = inject(UsuarioService).getToken();
	const isPublicPlanList = request.method === 'GET' && request.url.endsWith('/api/v1/plan/lista/planes');

	if (!token || request.url.endsWith('/auth/login') || isPublicPlanList) {
		return next(request);
	}

	return next(
		request.clone({
			setHeaders: {
				Authorization: `Bearer ${token}`,
			},
		}),
	);
};
