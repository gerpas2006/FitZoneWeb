import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { UsuarioLoginDto } from '../dto/usuarioLogin.dto';
import { LoginInterface } from '../interface/login.interface';
import type { Usuario } from '../models/usuario';
import { environment } from '../../environments/environment';
import { PageResponseDto } from '../dto/pageResponse.dto';

/** Datos que se envían para registrar un usuario de recepción. */
export interface RegisterUsuarioRequest {
	nombre: string;
	apellidos: string;
	username: string;
	password: string;
	verifyPassword: string;
}

/**
 * Datos que se envían para registrar un socio: los del usuario SIN contraseña
 * (el backend la genera y se la envía por correo) más los del socio.
 */
export interface RegisterSocioRequest extends Omit<RegisterUsuarioRequest, 'password' | 'verifyPassword'> {
	dni: string;
	email: string;
	telefono: string;
	matricula: string | null;
	planId: string;
}

/** Usuario tal y como lo devuelve la API. */
export interface UsuarioResponse {
	id: string;
	nombre: string;
	apellidos: string;
	username: string;
	rol: string;
	socioId: string | null;
}

/**
 * Servicio de autenticación y gestión de usuarios.
 *
 * Guarda la sesión (token JWT, roles y nombre de usuario) en localStorage para que
 * se mantenga al recargar la página. El interceptor lee el token de aquí y lo añade
 * a cada petición, y el guard lee los roles para proteger las rutas.
 *
 * Todas las comprobaciones `typeof localStorage` existen porque la aplicación usa SSR:
 * en el servidor no hay localStorage.
 */
@Injectable({ providedIn: 'root' })
export class UsuarioService {
	private readonly http = inject(HttpClient);
	private readonly loginUrl = `${environment.apiUrl}/auth/login`;

	// Claves con las que se guarda la sesión en localStorage
	private readonly tokenKey = 'fitzone_token';
	private readonly rolesKey = 'fitzone_roles';
	private readonly usernameKey = 'fitzone_username';

	/**
	 * Inicia sesión contra la API y guarda la sesión si las credenciales son correctas.
	 * @param credentials Usuario y contraseña.
	 * @returns Observable con la respuesta del login (token y roles).
	 */
	login(credentials: UsuarioLoginDto): Observable<LoginInterface> {
		return this.http.post<LoginInterface>(this.loginUrl, credentials).pipe(
			// tap permite guardar la sesión sin modificar la respuesta que recibe el componente
			tap((response) => {
				if (typeof localStorage !== 'undefined') {
					localStorage.setItem(this.tokenKey, response.token);
					// La API puede devolver un rol suelto o una lista: siempre se guarda como array
					const roles = Array.isArray(response.roles) ? response.roles : [response.roles];
					localStorage.setItem(this.rolesKey, JSON.stringify(roles));
					localStorage.setItem(this.usernameKey, response.username ?? credentials.username);
				}
			}),
		);
	}

	/**
	 * Recupera la contraseña: si el email pertenece a un socio, el backend genera
	 * una contraseña nueva y se la envía por correo.
	 * Devuelve 404 si no existe ningún socio con ese email.
	 */
	recuperarPassword(email: string): Observable<{ message: string }> {
		return this.http.post<{ message: string }>(
			`${environment.apiUrl}/auth/recuperar-password`,
			{ email },
		);
	}

	/**
	 * Registra un usuario de recepción o un socio (POST).
	 *
	 * Polimorfismo: recibe un `Usuario`, que puede ser un objeto Usuario o un Socio
	 * (Socio hereda de Usuario). El servicio no pregunta qué tipo es: cada objeto
	 * sabe a qué endpoint ir (endpointRegistro) y qué JSON enviar (toRequest).
	 * - new Usuario(...) → POST /auth/register/usuario
	 * - new Socio(...)   → POST /auth/register/socio
	 */
	registrar(usuario: Usuario): Observable<UsuarioResponse> {
		return this.http.post<UsuarioResponse>(
			`${environment.apiUrl}/auth/${usuario.endpointRegistro()}`,
			usuario.toRequest(),
		);
	}

	/** Lista paginada de los usuarios de la aplicación (solo ADMIN). */
	listarUsuarios(page = 0, size = 10): Observable<PageResponseDto<UsuarioResponse>> {
		const params = new HttpParams().set('page', page).set('size', size);
		return this.http.get<PageResponseDto<UsuarioResponse>>(`${environment.apiUrl}/usuario/listar`, { params });
	}

	/** Devuelve el token JWT guardado o null si no hay sesión. */
	getToken(): string | null {
		return typeof localStorage !== 'undefined'
			? localStorage.getItem(this.tokenKey)
			: null;
	}

	/** Devuelve el nombre del usuario que ha iniciado sesión o null si no hay sesión. */
	getUsername(): string | null {
		return typeof localStorage !== 'undefined'
			? localStorage.getItem(this.usernameKey)
			: null;
	}

	/**
	 * Devuelve los roles guardados en la sesión.
	 * Si el valor guardado está corrupto o no es un array, devuelve un array vacío.
	 */
	getRoles(): string[] {
		if (typeof localStorage === 'undefined') {
			return [];
		}

		try {
			const roles: unknown = JSON.parse(localStorage.getItem(this.rolesKey) ?? '[]');
			return Array.isArray(roles)
				? roles.filter((role): role is string => typeof role === 'string')
				: [];
		} catch {
			return [];
		}
	}

	/**
	 * true si el usuario tiene el rol indicado.
	 * Los roles pueden venir como "ROLE_ADMIN" o "ADMIN", así que se quita el prefijo.
	 */
	tieneRol(rol: string): boolean {
		return this.getRoles()
			.map((r) => r.replace(/^ROLE_/, '').toUpperCase())
			.includes(rol.toUpperCase());
	}

	/** true si hay un token guardado. */
	estaLogueado(): boolean {
		return this.getToken() !== null;
	}

	/** Cierra la sesión borrando todos los datos guardados en localStorage. */
	logout(): void {
		if (typeof localStorage !== 'undefined') {
			localStorage.removeItem(this.tokenKey);
			localStorage.removeItem(this.rolesKey);
			localStorage.removeItem(this.usernameKey);
		}
	}
}
