import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AforoResponseDto } from '../dto/aforoResponse.dto';
import { AccesoResponseDto } from '../dto/accesoResponse.dto';
import { SocioDentroDto } from '../dto/socioDentro.dto';

@Injectable({ providedIn: 'root' })
export class RecepcionService {
  private readonly accesoUrl = 'http://localhost:8080/api/v1/acceso';

  constructor(private readonly http: HttpClient) {}

  getSociosDentro(): Observable<SocioDentroDto[]> {
    return this.http.get<SocioDentroDto[]>(`${this.accesoUrl}/dentro`);
  }

  getAforo(): Observable<AforoResponseDto> {
    return this.http.get<AforoResponseDto>(`${this.accesoUrl}/contar/aforo`);
  }

  registrarEntrada(dni: string): Observable<AccesoResponseDto> {
    return this.http.post<AccesoResponseDto>(`${this.accesoUrl}/entrada/${encodeURIComponent(dni)}`, {});
  }

  registrarSalida(dni: string): Observable<AccesoResponseDto> {
    return this.http.post<AccesoResponseDto>(`${this.accesoUrl}/salida/${encodeURIComponent(dni)}`, {});
  }
}