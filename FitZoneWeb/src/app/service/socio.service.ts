import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SocioResponseDto } from '../dto/socioResponse.dto';

@Injectable({
	providedIn: 'root',
})
export class SocioService {
	URL_BASE = 'http://localhost:8080/api/v1/socio';

	constructor(private http: HttpClient) {}

	getSocios(): Observable<SocioResponseDto[]> {
		return this.http.get<SocioResponseDto[]>(`${this.URL_BASE}/listar`);
	}
}
