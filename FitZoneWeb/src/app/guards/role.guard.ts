import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UsuarioService } from '../service/usuario.service';

/**
 * Guard que protege las rutas según el rol del usuario.
 *
 * Cada ruta indica en `data.roles` qué roles pueden entrar (por ejemplo ['ADMIN']).
 * Si el usuario no tiene ninguno de esos roles (o no ha iniciado sesión),
 * se le redirige al login.
 */
export const roleGuard: CanActivateFn = (route) => {
	const usuarioService = inject(UsuarioService);
	const router = inject(Router);
	const allowedRoles = (route.data['roles'] as string[]).map((role) => role.toUpperCase());
	// Los roles pueden venir como "ROLE_ADMIN" o "ADMIN": se quita el prefijo para compararlos
	const userRoles = usuarioService.getRoles().map((role) =>
		role.replace(/^ROLE_/, '').toUpperCase(),
	);

	// Basta con que el usuario tenga uno de los roles permitidos
	return allowedRoles.some((role) => userRoles.includes(role))
		? true
		: router.createUrlTree(['/login']);
};