import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CuotaResponseDto } from '../dto/cuotaResponse.dto';
import { GenerarCuotasResponse } from '../dto/generarCuotasResponse.dto';
import { IngresosPorMesPlanDto } from '../dto/ingresosPorMesPlan.dto';
import { environment } from '../../environments/environment';

/**
 * Servicio de cuotas mensuales: generación, cobro, consulta e informes.
 */
@Injectable({
	providedIn: 'root',
})
export class CuotaService {
	private readonly URL_BASE = `${environment.apiUrl}/cuota`;

	constructor(private http: HttpClient) {}

	/**
	 * Genera las cuotas de un mes para todos los socios activos (POST).
	 * @param mes Mes de 1 a 12.
	 * @param anio Año.
	 * @returns Resumen con las cuotas creadas.
	 */
	generarCuotas(mes: number, anio: number): Observable<GenerarCuotasResponse> {
		return this.http.post<GenerarCuotasResponse>(
			`${this.URL_BASE}/generar?mes=${mes}&anio=${anio}`,
			{}
		);
	}

	/** Todas las cuotas de todos los socios. */
	listarTodasLasCuotas(): Observable<CuotaResponseDto[]> {
		return this.http.get<CuotaResponseDto[]>(`${this.URL_BASE}/todas-las-cuotas`);
	}

	/** Cuotas del socio que ha iniciado sesión. */
	listarMisCuotas(): Observable<CuotaResponseDto[]> {
		return this.http.get<CuotaResponseDto[]>(`${this.URL_BASE}/mis-cuotas`);
	}

	/**
	 * Busca las cuotas de un socio por su nombre.
	 * @param nombre Texto a buscar.
	 */
	buscarCuotaSocio(nombre: string): Observable<CuotaResponseDto[]> {
		return this.http.get<CuotaResponseDto[]>(
			`${this.URL_BASE}/buscar/${encodeURIComponent(nombre)}`
		);
	}

	/**
	 * Informe de ingresos agrupados por mes y plan.
	 * @param anio Año del informe.
	 */
	obtenerIngresos(anio: number): Observable<IngresosPorMesPlanDto[]> {
		return this.http.get<IngresosPorMesPlanDto[]>(
			`${this.URL_BASE}/informes/ingresos?anio=${anio}`
		);
	}

	/**
	 * Marca una cuota como pagada (cobro en recepción).
	 * @param id Id de la cuota.
	 */
	pagarCuota(id: string): Observable<CuotaResponseDto> {
		return this.http.post<CuotaResponseDto>(
			`${this.URL_BASE}/pagar/${encodeURIComponent(id)}`,
			{}
		);
	}
}
