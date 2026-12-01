import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { UsuarioLoginDto } from '../dto/usuarioLogin.dto';
import { LoginInterface } from '../interface/login.interface';

export interface RegisterUsuarioRequest {
	nombre: string;
	apellidos: string;
	username: string;
	password: string;
	verifyPassword: string;
}

export interface RegisterSocioRequest extends RegisterUsuarioRequest {
	dni: string;
	email: string;
	telefono: string;
	matricula: string | null;
	planId: string;
}

export interface UsuarioResponse {
	id: string;
	nombre: string;
	apellidos: string;
	username: string;
	rol: string;
	socioId: string | null;
}

@Injectable({ providedIn: 'root' })
export class UsuarioService {
	private readonly http = inject(HttpClient);
	private readonly loginUrl = 'http://localhost:8080/api/v1/auth/login';
	private readonly tokenKey = 'fitzone_token';
	private readonly rolesKey = 'fitzone_roles';

	login(credentials: UsuarioLoginDto): Observable<LoginInterface> {
		return this.http.post<LoginInterface>(this.loginUrl, credentials).pipe(
			tap((response) => {
				if (typeof localStorage !== 'undefined') {
					localStorage.setItem(this.tokenKey, response.token);
					const roles = Array.isArray(response.roles) ? response.roles : [response.roles];
					localStorage.setItem(this.rolesKey, JSON.stringify(roles));
				}
			}),
		);
	}

	registerUsuario(request: RegisterUsuarioRequest): Observable<UsuarioResponse> {
		return this.http.post<UsuarioResponse>(
			'http://localhost:8080/api/v1/auth/register/usuario',
			request,
		);
	}

	registerSocio(request: RegisterSocioRequest): Observable<UsuarioResponse> {
		return this.http.post<UsuarioResponse>(
			'http://localhost:8080/api/v1/auth/register/socio',
			request,
		);
	}

	listarUsuarios(): Observable<UsuarioResponse[]> {
		return this.http.get<UsuarioResponse[]>('http://localhost:8080/api/v1/usuario/listar');
	}

	getToken(): string | null {
		return typeof localStorage !== 'undefined'
			? localStorage.getItem(this.tokenKey)
			: null;
	}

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

	logout(): void {
		if (typeof localStorage !== 'undefined') {
			localStorage.removeItem(this.tokenKey);
			localStorage.removeItem(this.rolesKey);
		}
	}
}
