import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SocioFiltradoDto } from '../dto/socioFiltrado.dto';
import { SocioEditarDto } from '../dto/socioEditar.dto';
import { MiPerfilEditarDto } from '../dto/miPerfilEditar.dto';
import { SocioPerfilResponseDto } from '../dto/socioPerfilResponse.dto';
import { SocioResponseDto } from '../dto/socioResponse.dto';
import { CuotaResponseDto } from '../dto/cuotaResponse.dto';
import { SocioMorosoResponseDto } from '../dto/socioMoroso.dto';
import { environment } from '../../environments/environment';
import { PageResponseDto } from '../dto/pageResponse.dto';

// Se reexporta para no romper los imports que lo cogían de aquí
export type { PageResponseDto };

/**
 * Servicio de socios: listado, búsqueda, filtros paginados, edición, estado y morosos.
 */
@Injectable({
	providedIn: 'root',
})
export class SocioService {
	URL_BASE = `${environment.apiUrl}/socio`;

	constructor(private http: HttpClient) {}

	/**
	 * Listado paginado de todos los socios.
	 * @param page Página (empieza en 0).
	 * @param size Elementos por página.
	 */
	getSocios(page = 0, size = 10): Observable<PageResponseDto<SocioResponseDto>> {
		const params = new HttpParams().set('page', page).set('size', size);
		return this.http.get<PageResponseDto<SocioResponseDto>>(`${this.URL_BASE}/listar`, { params });
	}

	/** Ficha del socio que ha iniciado sesión. */
	getMiPerfil(): Observable<SocioPerfilResponseDto> {
		return this.http.get<SocioPerfilResponseDto>(`${this.URL_BASE}/mi-perfil`);
	}

	/**
	 * El socio que ha iniciado sesión edita sus propios datos.
	 * @param datos Nombre, apellidos, email, teléfono y matrícula.
	 * @returns La ficha actualizada.
	 */
	editarMiPerfil(datos: MiPerfilEditarDto): Observable<SocioPerfilResponseDto> {
		return this.http.put<SocioPerfilResponseDto>(`${this.URL_BASE}/mi-perfil`, datos);
	}

	/**
	 * Activa o desactiva un socio (PATCH: solo cambia un campo).
	 * @param id Id del socio.
	 */
	cambiarEstado(id: string): Observable<SocioResponseDto> {
		return this.http.patch<SocioResponseDto>(`${this.URL_BASE}/estado/${id}`, {});
	}

	/**
	 * Datos completos de un socio.
	 * @param id Id del socio.
	 */
	buscarFichaSocio(id: string): Observable<SocioResponseDto> {
		return this.http.get<SocioResponseDto>(`${this.URL_BASE}/buscar/id/${id}`);
	}

	/**
	 * Modifica los datos de un socio (PUT con el JSON del formulario).
	 * @param id Id del socio.
	 * @param socio Datos editados.
	 */
	editarSocio(id: string, socio: SocioEditarDto): Observable<SocioResponseDto> {
		return this.http.put<SocioResponseDto>(`${this.URL_BASE}/editar/${id}`, socio);
	}

	/**
	 * Filtra socios con paginación. Los filtros y la paginación se envían como parámetros de la URL.
	 * Solo se añaden los filtros que tienen valor.
	 * @param filtro Campos por los que filtrar (todos opcionales).
	 * @param page Página que se pide (empieza en 0).
	 * @param size Elementos por página.
	 * @param sort Campo y sentido de ordenación, por ejemplo "fechaAlta,asc".
	 */
	filtrar(
		filtro: SocioFiltradoDto,
		page = 0,
		size = 10,
		sort = 'fechaAlta,asc',
	): Observable<PageResponseDto<SocioResponseDto>> {
		let params = new HttpParams()
			.set('page', page)
			.set('size', size)
			.set('sort', sort);

		for (const [clave, valor] of Object.entries(filtro)) {
			if (valor) {
				params = params.set(clave, valor);
			}
		}

		return this.http.get<PageResponseDto<SocioResponseDto>>(`${this.URL_BASE}/filtrar`, {
			params,
		});
	}

	/**
	 * Busca un socio por su DNI.
	 * @param dni DNI del socio.
	 */
	buscarPorDni(dni: string): Observable<SocioResponseDto> {
		return this.http.get<SocioResponseDto>(`${this.URL_BASE}/buscar/dni/${encodeURIComponent(dni)}`);
	}

	/**
	 * Busca socios cuyo nombre contenga el texto indicado.
	 * @param nombre Texto a buscar.
	 */
	buscarPorNombre(nombre: string, page = 0, size = 10): Observable<PageResponseDto<SocioResponseDto>> {
		const params = new HttpParams().set('page', page).set('size', size);
		return this.http.get<PageResponseDto<SocioResponseDto>>(
			`${this.URL_BASE}/buscar/nombre/${encodeURIComponent(nombre)}`,
			{ params },
		);
	}

	/**
	 * Historial de cuotas de un socio, paginado.
	 * @param id Id del socio.
	 * @param page Página (empieza en 0).
	 * @param size Elementos por página.
	 */
	listarCuotasSocio(id: string, page = 0, size = 10): Observable<PageResponseDto<CuotaResponseDto>> {
		const params = new HttpParams().set('page', page).set('size', size);
		return this.http.get<PageResponseDto<CuotaResponseDto>>(`${this.URL_BASE}/cuotas/${id}`, { params });
	}

	/**
	 * Socios con cuotas pendientes en un mes.
	 * @param mes Mes de 1 a 12.
	 * @param anio Año.
	 */
	listarMorosos(mes: number, anio: number, page = 0, size = 10): Observable<PageResponseDto<SocioMorosoResponseDto>> {
		const params = new HttpParams().set('mes', mes).set('anio', anio).set('page', page).set('size', size);
		return this.http.get<PageResponseDto<SocioMorosoResponseDto>>(`${this.URL_BASE}/cuotas/pendientes`, { params });
	}
}
