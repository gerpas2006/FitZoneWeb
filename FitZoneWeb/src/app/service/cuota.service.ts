import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CuotaResponseDto } from '../dto/cuotaResponse.dto';
import { GenerarCuotasResponse } from '../dto/generarCuotasResponse.dto';
import { IngresosPorMesPlanDto } from '../dto/ingresosPorMesPlan.dto';
import { environment } from '../../environments/environment';
import { PageResponseDto } from '../dto/pageResponse.dto';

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

	/**
	 * Todas las cuotas de todos los socios, paginadas (las más recientes primero).
	 * @param page Página (empieza en 0).
	 * @param size Elementos por página.
	 */
	listarTodasLasCuotas(page = 0, size = 10): Observable<PageResponseDto<CuotaResponseDto>> {
		const params = new HttpParams().set('page', page).set('size', size);
		return this.http.get<PageResponseDto<CuotaResponseDto>>(`${this.URL_BASE}/todas-las-cuotas`, { params });
	}

	/** Cuotas del socio que ha iniciado sesión, paginadas. */
	listarMisCuotas(page = 0, size = 10): Observable<PageResponseDto<CuotaResponseDto>> {
		const params = new HttpParams().set('page', page).set('size', size);
		return this.http.get<PageResponseDto<CuotaResponseDto>>(`${this.URL_BASE}/mis-cuotas`, { params });
	}

	/**
	 * Busca las cuotas de un socio por su nombre, paginadas.
	 * @param nombre Texto a buscar.
	 */
	buscarCuotaSocio(nombre: string, page = 0, size = 10): Observable<PageResponseDto<CuotaResponseDto>> {
		const params = new HttpParams().set('page', page).set('size', size);
		return this.http.get<PageResponseDto<CuotaResponseDto>>(
			`${this.URL_BASE}/buscar/${encodeURIComponent(nombre)}`,
			{ params },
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
