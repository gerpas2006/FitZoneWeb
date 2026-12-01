import { Component, OnInit, computed, signal } from '@angular/core';
import { ReservaResponseDto } from '../../dto/reservaResponse.dto';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuSocio } from '../../layouts/menu-socio/menu-socio';
import { ActividadService } from '../../service/actividad.service';

@Component({
  imports: [MenuSocio, AdminHeader],
  selector: 'app-reservas-socio-page',
  styleUrl: './reservas-socio-page.css',
  templateUrl: './reservas-socio-page.html',
})
export class ReservasSocioPage implements OnInit {
  readonly reservas = signal<ReservaResponseDto[]>([]);
  readonly cargando = signal(true);
  readonly errorCarga = signal(false);
  readonly proximas = computed(() => this.reservas().filter(reserva =>
    new Date(reserva.fechaActividad).getTime() >= Date.now()
  ));
  readonly historial = computed(() => this.reservas().filter(reserva =>
    new Date(reserva.fechaActividad).getTime() < Date.now()
  ));

  constructor(private actividadService: ActividadService) {}

  ngOnInit(): void {
    this.cargarReservas();
  }

  cargarReservas(): void {
    this.cargando.set(true);
    this.errorCarga.set(false);
    this.actividadService.listarMisReservas().subscribe({
      next: reservas => {
        this.reservas.set(reservas);
        this.cargando.set(false);
      },
      error: () => {
        this.errorCarga.set(true);
        this.cargando.set(false);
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
