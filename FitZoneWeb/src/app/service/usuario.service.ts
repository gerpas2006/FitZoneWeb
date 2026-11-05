import { HttpClient } from '@angular/common/http';
import { Injectable} from '@angular/core';
import { Observable, tap } from 'rxjs';
import { UsuarioLoginDto } from '../dto/usuarioLogin.dto';
import { LoginInterface } from '../interface/login.interface';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
	private readonly loginUrl = 'http://localhost:8080/api/v1/auth/login';
	private readonly tokenKey = 'fitzone_token';
	private readonly rolesKey = 'fitzone_roles';

	constructor(private http: HttpClient){}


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

	hasRole(role: string): boolean {
		if (typeof localStorage === 'undefined') {
			return false;
		}

		const storedRoles = localStorage.getItem(this.rolesKey);
		if (!storedRoles) {
			return false;
		}

		const roles = JSON.parse(storedRoles) as string[];
		return roles.some((currentRole) =>
			currentRole.replace(/^ROLE_/, '').toUpperCase() === role.toUpperCase(),
		);
	}

	getToken(): string | null {
		return typeof localStorage !== 'undefined'
			? localStorage.getItem(this.tokenKey)
			: null;
	}

	logout(): void {
		if (typeof localStorage !== 'undefined') {
			localStorage.removeItem(this.tokenKey);
			localStorage.removeItem(this.rolesKey);
		}
	}
}
