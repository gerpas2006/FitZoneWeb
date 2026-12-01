import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MonitorDto } from '../dto/monitor.dto';

@Injectable({
	providedIn: 'root',
})
export class MonitorService {
	private readonly URL_BASE = 'http://localhost:8080/api/v1/monitor';

	constructor(private http: HttpClient) {}

	listarMonitores(): Observable<MonitorDto[]> {
		return this.http.get<MonitorDto[]>(`${this.URL_BASE}/all`);
	}
}
