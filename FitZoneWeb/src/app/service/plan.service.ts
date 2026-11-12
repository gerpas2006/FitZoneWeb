import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PlanResponseDto } from '../dto/planResponse.dto';

@Injectable({
	providedIn: 'root',
})
export class PlanService {
	private readonly URL_BASE = 'http://localhost:8080/api/v1/plan';

	constructor(private http: HttpClient) {}

	listarPlanes(): Observable<PlanResponseDto[]> {
		return this.http.get<PlanResponseDto[]>(`${this.URL_BASE}/lista/planes`);
	}
}