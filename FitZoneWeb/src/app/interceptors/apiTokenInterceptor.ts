import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { UsuarioService } from '../service/usuario.service';

export const apiTokenInterceptor: HttpInterceptorFn = (request, next) => {
	const token = inject(UsuarioService).getToken();

	if (!token || request.url.endsWith('/auth/login')) {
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
