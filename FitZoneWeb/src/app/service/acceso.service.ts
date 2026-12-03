import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AforoResponseDto } from '../dto/aforoResponse.dto';
import { AccesoResponseDto } from '../dto/accesoResponse.dto';
import { SocioDentroGymDto } from '../dto/socioDentroGym.dto';
import { environment } from '../../environments/environment';

/**
 * Servicio del control de accesos al gimnasio (torno y aforo).
 */
@Injectable({
	providedIn: 'root',
})
export class AccesoService {
	private readonly URL_BASE = `${environment.apiUrl}/acceso`;

	constructor(private http: HttpClient) {}

	/** Socios que están ahora mismo dentro del gimnasio (se usa en la pantalla de aforo). */
	getSociosDentro(): Observable<SocioDentroGymDto[]> {
		return this.http.get<SocioDentroGymDto[]>(`${this.URL_BASE}/dentro`);
	}

	/** Número de personas dentro y aforo máximo. */
	contarAforo(): Observable<AforoResponseDto> {
		return this.http.get<AforoResponseDto>(`${this.URL_BASE}/contar/aforo`);
	}

	/**
	 * Registra la entrada de un socio por el torno (POST).
	 * @param dni DNI del socio; se codifica para usarlo de forma segura en la URL.
	 */
	tornoEntrada(dni: string): Observable<AccesoResponseDto> {
		return this.http.post<AccesoResponseDto>(`${this.URL_BASE}/entrada/${encodeURIComponent(dni)}`, null);
	}

	/**
	 * Registra la salida de un socio por el torno (POST).
	 * @param dni DNI del socio.
	 */
	tornoSalida(dni: string): Observable<AccesoResponseDto> {
		return this.http.post<AccesoResponseDto>(`${this.URL_BASE}/salida/${encodeURIComponent(dni)}`, null);
	}

	/** Últimos accesos registrados (entradas y salidas). */
	getAccesosRecientes(): Observable<AccesoResponseDto[]> {
		return this.http.get<AccesoResponseDto[]>(`${this.URL_BASE}/reciente`);
	}
}
