import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { UsuarioLoginDto } from '../dto/usuarioLogin.dto';
import { LoginInterface } from '../interface/login.interface';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
	private readonly http = inject(HttpClient);
	private readonly loginUrl = 'http://localhost:8080/api/v1/auth/login';
	private readonly tokenKey = 'fitzone_token';

	login(credentials: UsuarioLoginDto): Observable<LoginInterface> {
		return this.http.post<LoginInterface>(this.loginUrl, credentials).pipe(
			tap((response) => {
				if (typeof localStorage !== 'undefined') {
					localStorage.setItem(this.tokenKey, response.token);
				}
			}),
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
		}
	}
}
