import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CuotaResponseDto } from '../dto/cuotaResponse.dto';

@Injectable({
	providedIn: 'root',
})
export class CuotaService {
	private readonly URL_BASE = 'http://localhost:8080/api/v1/cuota';

	constructor(private http: HttpClient) {}

	listarTodasLasCuotas(): Observable<CuotaResponseDto[]> {
		return this.http.get<CuotaResponseDto[]>(`${this.URL_BASE}/todas-las-cuotas`);
	}

	buscarCuotaSocio(nombre: string): Observable<CuotaResponseDto[]> {
		return this.http.get<CuotaResponseDto[]>(
			`${this.URL_BASE}/buscar/${encodeURIComponent(nombre)}`
		);
	}
}
