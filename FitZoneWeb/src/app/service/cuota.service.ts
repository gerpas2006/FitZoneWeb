import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CuotaResponseDto } from '../dto/cuotaResponse.dto';
import { GenerarCuotasResponse } from '../dto/generarCuotasResponse.dto';
import { IngresosPorMesPlanDto } from '../dto/ingresosPorMesPlan.dto';

@Injectable({
	providedIn: 'root',
})
export class CuotaService {
	private readonly URL_BASE = 'http://localhost:8080/api/v1/cuota';

	constructor(private http: HttpClient) {}

	generarCuotas(mes: number, anio: number): Observable<GenerarCuotasResponse> {
		return this.http.post<GenerarCuotasResponse>(
			`${this.URL_BASE}/generar?mes=${mes}&anio=${anio}`,
			{}
		);
	}

	listarTodasLasCuotas(): Observable<CuotaResponseDto[]> {
		return this.http.get<CuotaResponseDto[]>(`${this.URL_BASE}/todas-las-cuotas`);
	}

	listarMisCuotas(): Observable<CuotaResponseDto[]> {
		return this.http.get<CuotaResponseDto[]>(`${this.URL_BASE}/mis-cuotas`);
	}

	buscarCuotaSocio(nombre: string): Observable<CuotaResponseDto[]> {
		return this.http.get<CuotaResponseDto[]>(
			`${this.URL_BASE}/buscar/${encodeURIComponent(nombre)}`
		);
	}

	obtenerIngresos(anio: number): Observable<IngresosPorMesPlanDto[]> {
		return this.http.get<IngresosPorMesPlanDto[]>(
			`${this.URL_BASE}/informes/ingresos?anio=${anio}`
		);
	}

	pagarCuota(id: string): Observable<CuotaResponseDto> {
		return this.http.post<CuotaResponseDto>(
			`${this.URL_BASE}/pagar/${encodeURIComponent(id)}`,
			{}
		);
	}
}
