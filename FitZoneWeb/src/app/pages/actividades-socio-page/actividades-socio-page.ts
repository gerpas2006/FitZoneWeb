import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActividadResponseDto } from '../../dto/actividadResponse.dto';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuSocio } from '../../layouts/menu-socio/menu-socio';
import { ActividadService } from '../../service/actividad.service';
import { MonitorService } from '../../service/monitor.service';

import { Paginador } from '../../components/paginador/paginador';

@Component({
  imports: [CommonModule, MenuSocio, AdminHeader, Paginador],
  selector: 'app-actividades-socio-page',
  styleUrl: './actividades-socio-page.css',
  templateUrl: './actividades-socio-page.html',
})
export class ActividadesSocioPage implements OnInit {

  // --- Paginación (la hace el servidor) ---
  readonly pagina = signal(0);
  readonly totalPaginas = signal(0);
  /** Día del filtro. Vacío = se muestran las próximas actividades. */
  readonly fechaSeleccionada = signal('');
  /** Fecha de hoy (yyyy-MM-dd), para no dejar elegir días pasados en el calendario. */
  readonly hoy = this.fechaLocalHoy();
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
    this.cargarMonitores();
    this.cargarActividades();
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

  /**
   * Carga una página de las próximas actividades, o de las del día elegido.
   * @param pagina Número de página (empieza en 0).
   * @param mostrarCarga false para refrescar sin enseñar el spinner (tras reservar).
   */
  cargarActividades(pagina = 0, mostrarCarga = true): void {
    this.cargando.set(mostrarCarga);
    this.errorCarga.set(false);
    const fecha = this.fechaSeleccionada();
    const peticion = fecha
      ? this.actividadService.buscarDisponibles(fecha, pagina)
      : this.actividadService.listarProximas(pagina);
    peticion.subscribe({
      next: resp => {
        // La API ya las devuelve ordenadas por fecha
        this.actividades.set(resp.content);
        this.pagina.set(resp.number);
        this.totalPaginas.set(resp.totalPages);
        this.cargando.set(false);
      },
      error: error => {
        this.cargando.set(false);
        this.actividades.set([]);
        // La API responde 404 cuando ese día no tiene actividades: no es un fallo,
        // así que no se marca como error de carga (no aparece "Reintentar")
        const sinActividades = error instanceof HttpErrorResponse && error.status === 404;
        this.errorCarga.set(!sinActividades);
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

  /** Quita el filtro de fecha y vuelve a las próximas actividades. */
  quitarFiltroFecha(): void {
    this.fechaSeleccionada.set('');
    this.mensajeReserva.set('');
    this.cargarActividades();
  }

  /** Día (dd/MM) de la actividad, para el listado de próximas. */
  dia(fechaHora: string): string {
    return new Date(fechaHora).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' });
  }

  reservar(actividad: ActividadResponseDto): void {
    this.mensajeReserva.set('');
    this.actualizarSet(this.reservando, actividad.id, true);
    this.actividadService.reservar(actividad.id).subscribe({
      next: () => {
        this.actualizarSet(this.reservadas, actividad.id, true);
        this.actualizarSet(this.reservando, actividad.id, false);
        this.mensajeReserva.set(`Plaza reservada para ${actividad.nombre}.`);
        // Se refresca la misma página para ver las plazas actualizadas
        this.cargarActividades(this.pagina(), false);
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
