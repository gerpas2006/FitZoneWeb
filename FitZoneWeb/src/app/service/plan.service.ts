import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PlanResponseDto } from '../dto/planResponse.dto';
import { environment } from '../../environments/environment';

/**
 * Servicio de planes del gimnasio. El listado es público (no necesita token).
 */
@Injectable({
	providedIn: 'root',
})
export class PlanService {
	private readonly URL_BASE = `${environment.apiUrl}/plan`;

	constructor(private http: HttpClient) {}

	/** Lista de planes con su precio mensual. */
	listarPlanes(): Observable<PlanResponseDto[]> {
		return this.http.get<PlanResponseDto[]>(`${this.URL_BASE}/lista/planes`);
	}
}