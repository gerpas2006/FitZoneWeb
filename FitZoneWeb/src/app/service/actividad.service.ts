import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ActividadResponseDto } from '../dto/actividadResponse.dto';

@Injectable({ providedIn: 'root' })
export class ActividadService {
	private readonly URL_ACTIVIDAD = 'http://localhost:8080/api/v1/actividad';
	private readonly URL_RESERVA = 'http://localhost:8080/api/v1/reserva';

	constructor(private http: HttpClient) {}

	buscarDisponibles(fecha: string): Observable<ActividadResponseDto[]> {
		const params = new HttpParams().set('fecha', fecha);
		return this.http.get<ActividadResponseDto[]>(`${this.URL_ACTIVIDAD}/disponibles`, { params });
	}

	reservar(actividadId: string): Observable<unknown> {
		return this.http.post(`${this.URL_RESERVA}/reservar`, { actividadId });
	}
}