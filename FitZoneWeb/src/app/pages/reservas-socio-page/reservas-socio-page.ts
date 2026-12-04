import { Component, OnInit, computed, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ReservaResponseDto } from '../../dto/reservaResponse.dto';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuSocio } from '../../layouts/menu-socio/menu-socio';
import { ActividadService } from '../../service/actividad.service';
import { EstadoCarga } from '../../components/estado-carga/estado-carga';
import { Paginador } from '../../components/paginador/paginador';

@Component({
  imports: [MenuSocio, AdminHeader, EstadoCarga, Paginador],
  selector: 'app-reservas-socio-page',
  styleUrl: './reservas-socio-page.css',
  templateUrl: './reservas-socio-page.html',
})
export class ReservasSocioPage implements OnInit {
  readonly reservas = signal<ReservaResponseDto[]>([]);
  readonly cargando = signal(true);
  readonly errorCarga = signal(false);
  /** Id de la reserva que se está cancelando (para deshabilitar su botón y mostrar "Cancelando…"). */
  readonly cancelandoId = signal<string | null>(null);
  /** Mensajes de resultado de la cancelación. */
  readonly mensajeExito = signal('');
  readonly mensajeError = signal('');
  // --- Paginación (la hace el servidor) ---
  readonly pagina = signal(0);
  readonly totalPaginas = signal(0);

  // La API las devuelve de la más reciente a la más antigua, así que las futuras
  // (como mucho 3) están en la primera página. Se muestran en orden cronológico.
  readonly proximas = computed(() => this.reservas().filter(reserva =>
    new Date(reserva.fechaActividad).getTime() >= Date.now()
  ).reverse());
  readonly historial = computed(() => this.reservas().filter(reserva =>
    new Date(reserva.fechaActividad).getTime() < Date.now()
  ));

  constructor(private actividadService: ActividadService) {}

  ngOnInit(): void {
    this.cargarReservas();
  }

  /**
   * Pide a la API una página de reservas del socio.
   * @param pagina Número de página (empieza en 0).
   */
  cargarReservas(pagina = 0): void {
    this.cargando.set(true);
    this.errorCarga.set(false);
    this.actividadService.listarMisReservas(pagina).subscribe({
      next: resp => {
        this.reservas.set(resp.content);
        this.pagina.set(resp.number);
        this.totalPaginas.set(resp.totalPages);
        this.cargando.set(false);
      },
      error: () => {
        this.errorCarga.set(true);
        this.cargando.set(false);
      },
    });
  }

  /**
   * Cancela una reserva futura tras pedir confirmación (DELETE a la API).
   * Si va bien, se quita de la lista en el momento sin volver a pedirla al servidor.
   * @param reserva Reserva que se quiere cancelar.
   */
  cancelarReserva(reserva: ReservaResponseDto): void {
    const texto = `¿Quieres cancelar tu reserva de ${reserva.nombreActividad} el ${this.fecha(reserva.fechaActividad)} a las ${this.hora(reserva.fechaActividad)}?`;
    if (!window.confirm(texto)) {
      return;
    }

    this.cancelandoId.set(reserva.id);
    this.mensajeExito.set('');
    this.mensajeError.set('');

    this.actividadService.cancelarReserva(reserva.id).subscribe({
      next: () => {
        // filter crea un array nuevo sin la reserva cancelada
        this.reservas.update(lista => lista.filter(r => r.id !== reserva.id));
        this.mensajeExito.set(`Te has quitado de ${reserva.nombreActividad}. Tu plaza queda libre.`);
        this.cancelandoId.set(null);
      },
      error: (error: HttpErrorResponse) => {
        // Se muestra el mensaje del servidor (por ejemplo, si la actividad ya ha empezado)
        const cuerpo = error.error as { message?: string; detail?: string } | null;
        this.mensajeError.set(cuerpo?.message ?? cuerpo?.detail ?? 'No se ha podido cancelar la reserva.');
        this.cancelandoId.set(null);
      },
    });
  }

  fecha(fechaHora: string): string {
    return new Date(fechaHora).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  }

  hora(fechaHora: string): string {
    return new Date(fechaHora).toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
