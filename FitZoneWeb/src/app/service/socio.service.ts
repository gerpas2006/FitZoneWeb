import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SocioFiltradoDto } from '../dto/socioFiltrado.dto';
import { SocioEditarDto } from '../dto/socioEditar.dto';
import { SocioPerfilResponseDto } from '../dto/socioPerfilResponse.dto';
import { SocioResponseDto } from '../dto/socioResponse.dto';

export interface PageResponseDto<T> {
	content: T[];
	totalElements: number;
	totalPages: number;
	size: number;
	number: number;
}

@Injectable({
	providedIn: 'root',
})
export class SocioService {
	URL_BASE = 'http://localhost:8080/api/v1/socio';

	constructor(private http: HttpClient) {}

	getSocios(): Observable<SocioResponseDto[]> {
		return this.http.get<SocioResponseDto[]>(`${this.URL_BASE}/listar`);
	}

	getMiPerfil(): Observable<SocioPerfilResponseDto> {
		return this.http.get<SocioPerfilResponseDto>(`${this.URL_BASE}/mi-perfil`);
	}

	cambiarEstado(id: string): Observable<SocioResponseDto> {
		return this.http.patch<SocioResponseDto>(`${this.URL_BASE}/estado/${id}`, {});
	}

	buscarFichaSocio(id: string): Observable<SocioResponseDto> {
		return this.http.get<SocioResponseDto>(`${this.URL_BASE}/buscar/id/${id}`);
	}

	editarSocio(id: string, socio: SocioEditarDto): Observable<SocioResponseDto> {
		return this.http.put<SocioResponseDto>(`${this.URL_BASE}/editar/${id}`, socio);
	}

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
}
