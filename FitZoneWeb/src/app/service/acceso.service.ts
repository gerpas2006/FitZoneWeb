import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AforoResponseDto } from '../dto/aforoResponse.dto';
import { AccesoResponseDto } from '../dto/accesoResponse.dto';
import { SocioDentroGymDto } from '../dto/socioDentroGym.dto';

@Injectable({
	providedIn: 'root',
})
export class AccesoService {
	private readonly URL_BASE = 'http://localhost:8080/api/v1/acceso';

	constructor(private http: HttpClient) {}

	getSociosDentro(): Observable<SocioDentroGymDto[]> {
		return this.http.get<SocioDentroGymDto[]>(`${this.URL_BASE}/dentro`);
	}

	contarAforo(): Observable<AforoResponseDto> {
		return this.http.get<AforoResponseDto>(`${this.URL_BASE}/contar/aforo`);
	}

	tornoEntrada(dni: string): Observable<AccesoResponseDto> {
		return this.http.post<AccesoResponseDto>(`${this.URL_BASE}/entrada/${encodeURIComponent(dni)}`, null);
	}

	tornoSalida(dni: string): Observable<AccesoResponseDto> {
		return this.http.post<AccesoResponseDto>(`${this.URL_BASE}/salida/${encodeURIComponent(dni)}`, null);
	}

	getAccesosRecientes(): Observable<AccesoResponseDto[]> {
		return this.http.get<AccesoResponseDto[]>(`${this.URL_BASE}/reciente`);
	}
}
