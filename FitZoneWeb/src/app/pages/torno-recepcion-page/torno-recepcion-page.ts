import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';
import { AforoResponseDto } from '../../dto/aforoResponse.dto';
import { AccesoResponseDto } from '../../dto/accesoResponse.dto';
import { RecepcionService } from '../../service/recepcion.service';
import { finalize, timeout } from 'rxjs';

@Component({
  imports: [FormsModule, MenuRecepcion, AdminHeader],
  selector: 'app-torno-recepcion-page',
  styleUrl: './torno-recepcion-page.css',
  templateUrl: './torno-recepcion-page.html',
})
export class TornoRecepcionPage implements OnInit {
  dni = '';
  aforo: AforoResponseDto = {
    personasDentro: 0,
    aforoMaximo: 0,
  };
  error: string | null = null;
  resultado: string | null = null;
  procesando = false;
  actividad: Array<{ tipo: 'ENTRADA' | 'SALIDA'; respuesta: AccesoResponseDto }> = [];

  private readonly recepcionService = inject(RecepcionService);

  ngOnInit(): void {
    this.obtenerAforo();
  }

  obtenerAforo(): void {
    this.recepcionService.getAforo().subscribe({
      next: (aforo) => {
        this.aforo = aforo;
        this.error = null;
      },
      error: (error: unknown) => {
        this.error = this.obtenerMensajeError(error, 'No se ha podido cargar el aforo.');
      },
    });
  }

  registrarEntrada(): void {
    this.registrarAcceso('ENTRADA');
  }

  registrarSalida(): void {
    this.registrarAcceso('SALIDA');
  }

  registrarAcceso(tipo: 'ENTRADA' | 'SALIDA'): void {
    const dni = this.dni.trim();
    if (!dni || this.procesando) {
      this.error = 'Introduce el DNI del socio.';
      return;
    }

    this.procesando = true;
    this.error = null;
    this.resultado = null;

    const peticion = tipo === 'ENTRADA'
      ? this.recepcionService.registrarEntrada(dni)
      : this.recepcionService.registrarSalida(dni);

    peticion.pipe(
      timeout(10000),
      finalize(() => {
        this.procesando = false;
      }),
    ).subscribe({
      next: (respuesta) => {
        this.actividad = [{ tipo, respuesta }, ...this.actividad].slice(0, 5);
        this.dni = '';
        this.resultado = respuesta.resultado
          ? `${tipo} registrada correctamente.`
          : respuesta.motivoRechazo ?? 'Acceso rechazado.';
        this.obtenerAforo();
      },
      error: (error: unknown) => {
        this.procesando = false;
        this.error = this.obtenerMensajeError(error, 'No se ha podido registrar el acceso.');
      },
    });
  }

  private obtenerMensajeError(error: unknown, mensajePorDefecto: string): string {
    if (!error || typeof error !== 'object') {
      return mensajePorDefecto;
    }

    const respuesta = error as {
      error?: unknown;
      message?: unknown;
    };

    if (typeof respuesta.error === 'string' && respuesta.error.trim()) {
      return respuesta.error;
    }

    if (respuesta.error && typeof respuesta.error === 'object') {
      const cuerpo = respuesta.error as { message?: unknown; error?: unknown };

      if (typeof cuerpo.message === 'string' && cuerpo.message.trim()) {
        return cuerpo.message;
      }

      if (typeof cuerpo.error === 'string' && cuerpo.error.trim()) {
        return cuerpo.error;
      }
    }

    if (typeof respuesta.message === 'string' && respuesta.message.trim()) {
      return respuesta.message;
    }

    return mensajePorDefecto;
  }

  formatearHora(fecha: string): string {
    return new Date(fecha).toLocaleTimeString('es-ES');
  }

  get porcentajeAforo(): number {
    if (this.aforo.aforoMaximo === 0) {
      return 0;
    }

    return Math.min((this.aforo.personasDentro / this.aforo.aforoMaximo) * 100, 100);
  }
}
