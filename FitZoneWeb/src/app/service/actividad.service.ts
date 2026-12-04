import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ActividadResponseDto } from '../dto/actividadResponse.dto';
import { ReservaResponseDto } from '../dto/reservaResponse.dto';
import { CrearActividadRequestDto } from '../dto/crearActividadRequest.dto';
import { environment } from '../../environments/environment';
import { PageResponseDto } from '../dto/pageResponse.dto';

/**
 * Servicio de actividades dirigidas y reservas del socio.
 */
@Injectable({ providedIn: 'root' })
export class ActividadService {
	private readonly URL_ACTIVIDAD = `${environment.apiUrl}/actividad`;
	private readonly URL_RESERVA = `${environment.apiUrl}/reserva`;

	constructor(private http: HttpClient) {}

	/**
	 * Próximas actividades (de ahora en adelante), ordenadas por fecha. Endpoint público.
	 * Es el listado por defecto de la página pública y del resto de pantallas.
	 */
	listarProximas(page = 0, size = 10): Observable<PageResponseDto<ActividadResponseDto>> {
		const params = new HttpParams().set('page', page).set('size', size);
		return this.http.get<PageResponseDto<ActividadResponseDto>>(`${this.URL_ACTIVIDAD}/proximas`, { params });
	}

	/**
	 * Filtro: actividades de un día concreto. La fecha se envía como parámetro de la URL (?fecha=yyyy-MM-dd).
	 * @param fecha Día a consultar en formato yyyy-MM-dd.
	 */
	buscarDisponibles(fecha: string, page = 0, size = 10): Observable<PageResponseDto<ActividadResponseDto>> {
		const params = new HttpParams().set('fecha', fecha).set('page', page).set('size', size);
		return this.http.get<PageResponseDto<ActividadResponseDto>>(`${this.URL_ACTIVIDAD}/disponibles`, { params });
	}

	/**
	 * Reserva una plaza en una actividad para el socio que ha iniciado sesión (POST con JSON).
	 * @param actividadId Id de la actividad.
	 */
	reservar(actividadId: string): Observable<unknown> {
		return this.http.post(`${this.URL_RESERVA}/reservar`, { actividadId });
	}

	/** Reservas del socio que ha iniciado sesión (la API lo identifica por el token). */
	listarMisReservas(page = 0, size = 10): Observable<PageResponseDto<ReservaResponseDto>> {
		const params = new HttpParams().set('page', page).set('size', size);
		return this.http.get<PageResponseDto<ReservaResponseDto>>(`${this.URL_RESERVA}/mis-reservas`, { params });
	}

	/**
	 * Cancela una reserva del socio: el socio se quita de la actividad (DELETE).
	 * La API responde 204 No Content, por eso el Observable no devuelve datos.
	 * @param reservaId Id de la reserva a cancelar.
	 */
	cancelarReserva(reservaId: string): Observable<void> {
		return this.http.delete<void>(`${this.URL_RESERVA}/${encodeURIComponent(reservaId)}`);
	}

	/**
	 * Crea una actividad nueva (solo ADMIN). Envía los datos como JSON en el cuerpo (POST).
	 * @param actividad Datos de la actividad, ya validados en el formulario.
	 * @returns La actividad creada, con 0 reservas.
	 */
	crearActividad(actividad: CrearActividadRequestDto): Observable<ActividadResponseDto> {
		return this.http.post<ActividadResponseDto>(`${this.URL_ACTIVIDAD}/crear`, actividad);
	}
}
