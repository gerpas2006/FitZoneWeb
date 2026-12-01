import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActividadResponseDto } from '../../dto/actividadResponse.dto';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuSocio } from '../../layouts/menu-socio/menu-socio';
import { ActividadService } from '../../service/actividad.service';
import { MonitorService } from '../../service/monitor.service';

@Component({
  imports: [CommonModule, MenuSocio, AdminHeader],
  selector: 'app-actividades-socio-page',
  styleUrl: './actividades-socio-page.css',
  templateUrl: './actividades-socio-page.html',
})
export class ActividadesSocioPage implements OnInit {
  readonly fechaSeleccionada = signal(this.fechaLocalHoy());
  readonly actividades = signal<ActividadResponseDto[]>([]);
  readonly cargando = signal(false);
  readonly errorCarga = signal(false);
  readonly mensajeReserva = signal('');
  readonly modalError = signal('');
  readonly reservando = signal<Set<string>>(new Set());
  readonly reservadas = signal<Set<string>>(new Set());
  readonly monitores = signal<Map<string, string>>(new Map());

  constructor(
    private actividadService: ActividadService,
    private monitorService: MonitorService,
  ) {}

  ngOnInit(): void {
    this.cargarActividades();
    this.cargarMonitores();
  }

  cargarMonitores(): void {
    this.monitorService.listarMonitores().subscribe({
      next: monitores => {
        this.monitores.set(new Map(
          monitores.map(m => [m.id, `${m.nombre} ${m.apellido ?? ''}`.trim()])
        ));
      },
      error: () => this.monitores.set(new Map()),
    });
  }

  nombreMonitor(actividad: ActividadResponseDto): string | null {
    return actividad.monitorId ? this.monitores().get(actividad.monitorId) ?? null : null;
  }

  cargarActividades(mostrarCarga = true): void {
    this.cargando.set(mostrarCarga);
    this.errorCarga.set(false);
    this.actividadService.buscarDisponibles(this.fechaSeleccionada()).subscribe({
      next: actividades => {
        this.actividades.set([...actividades].sort(
          (a, b) => new Date(a.fechaHora).getTime() - new Date(b.fechaHora).getTime()
        ));
        this.cargando.set(false);
      },
      error: error => {
        this.errorCarga.set(true);
        this.cargando.set(false);
        this.modalError.set(this.mensajeError(
          error,
          'No se han podido cargar las actividades. Inténtalo de nuevo.'
        ));
      },
    });
  }

  cambiarFecha(fecha: string): void {
    if (!fecha) return;
    this.fechaSeleccionada.set(fecha);
    this.mensajeReserva.set('');
    this.cargarActividades();
  }

  reservar(actividad: ActividadResponseDto): void {
    this.mensajeReserva.set('');
    this.actualizarSet(this.reservando, actividad.id, true);
    this.actividadService.reservar(actividad.id).subscribe({
      next: () => {
        this.actualizarSet(this.reservadas, actividad.id, true);
        this.actualizarSet(this.reservando, actividad.id, false);
        this.mensajeReserva.set(`Plaza reservada para ${actividad.nombre}.`);
        this.cargarActividades(false);
      },
      error: error => {
        this.actualizarSet(this.reservando, actividad.id, false);
        this.modalError.set(this.mensajeError(
          error,
          'No se ha podido reservar la actividad. Inténtalo de nuevo.'
        ));
      },
    });
  }

  cerrarModalError(): void {
    this.modalError.set('');
  }

  reintentarCarga(): void {
    this.cerrarModalError();
    this.cargarActividades();
  }

  porcentajeAforo(actividad: ActividadResponseDto): number {
    if (actividad.aforoMaximo <= 0) return 0;
    return Math.min(100, (actividad.reservasActuales / actividad.aforoMaximo) * 100);
  }

  esFutura(actividad: ActividadResponseDto): boolean {
    return new Date(actividad.fechaHora).getTime() > Date.now();
  }

  hora(fechaHora: string): string {
    return new Date(fechaHora).toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  private fechaLocalHoy(): string {
    const hoy = new Date();
    const zonaHoraria = hoy.getTimezoneOffset() * 60000;
    return new Date(hoy.getTime() - zonaHoraria).toISOString().slice(0, 10);
  }

  private actualizarSet(conjunto: typeof this.reservando, id: string, agregar: boolean): void {
    const nuevos = new Set(conjunto());
    if (agregar) nuevos.add(id);
    else nuevos.delete(id);
    conjunto.set(nuevos);
  }

  private mensajeError(error: unknown, mensajePorDefecto: string): string {
    if (error instanceof HttpErrorResponse) {
      const cuerpo = error.error as { message?: string; detail?: string } | string | null;
      if (typeof cuerpo === 'string' && cuerpo) return cuerpo;
      if (cuerpo && typeof cuerpo === 'object') {
        if (cuerpo.message) return cuerpo.message;
        if (cuerpo.detail) return cuerpo.detail;
      }
    }
    return mensajePorDefecto;
  }
}
