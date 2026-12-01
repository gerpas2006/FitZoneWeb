import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UsuarioService } from '../service/usuario.service';

export const roleGuard: CanActivateFn = (route) => {
	const usuarioService = inject(UsuarioService);
	const router = inject(Router);
	const allowedRoles = (route.data['roles'] as string[]).map((role) => role.toUpperCase());
	const userRoles = usuarioService.getRoles().map((role) =>
		role.replace(/^ROLE_/, '').toUpperCase(),
	);

	return allowedRoles.some((role) => userRoles.includes(role))
		? true
		: router.createUrlTree(['/login']);
};