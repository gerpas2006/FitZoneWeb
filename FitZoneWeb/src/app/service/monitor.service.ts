import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Monitor } from '../interface/monitor.interface';
import { environment } from '../../environments/environment';

/**
 * Servicio de monitores (se usa para mostrar quién imparte cada actividad).
 */
@Injectable({
	providedIn: 'root',
})
export class MonitorService {
	private readonly URL_BASE = `${environment.apiUrl}/monitor`;

	constructor(private http: HttpClient) {}

	/** Lista de todos los monitores. */
	listarMonitores(): Observable<Monitor[]> {
		return this.http.get<Monitor[]>(`${this.URL_BASE}/all`);
	}
}
