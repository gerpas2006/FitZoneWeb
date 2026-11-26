import { CommonModule } from '@angular/common';
import { Component, computed, OnInit, signal } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';
import { CuotaResponseDto } from '../../dto/cuotaResponse.dto';
import { CuotaService } from '../../service/cuota.service';

@Component({
  imports: [CommonModule, MenuRecepcion, AdminHeader],
  selector: 'app-cuotas-recepcion-page',
  styleUrl: './cuotas-recepcion-page.css',
  templateUrl: './cuotas-recepcion-page.html',
})
export class CuotasRecepcionPage implements OnInit {
  cuotas = signal<CuotaResponseDto[]>([]);
  mesSeleccionado = signal<number | null>(null);
  anioSeleccionado = signal<number | null>(null);

  // Signals de pago
  pagandoId = signal<string | null>(null);
  errorPago = signal('');
  cuotaAConfirmar = signal<CuotaResponseDto | null>(null);

  cuotasFiltradas = computed(() =>
    this.cuotas().filter(cuota => {
      const coincideMes = this.mesSeleccionado() === null || cuota.mes === this.mesSeleccionado();
      const coincideAnio = this.anioSeleccionado() === null || cuota.anio === this.anioSeleccionado();
      return coincideMes && coincideAnio;
    })
  );

  aniosDisponibles = computed(() =>
    [...new Set(this.cuotas().map(cuota => cuota.anio))].sort((a, b) => b - a)
  );

  readonly meses = [
    { valor: 1, nombre: 'Enero' },
    { valor: 2, nombre: 'Febrero' },
    { valor: 3, nombre: 'Marzo' },
    { valor: 4, nombre: 'Abril' },
    { valor: 5, nombre: 'Mayo' },
    { valor: 6, nombre: 'Junio' },
    { valor: 7, nombre: 'Julio' },
    { valor: 8, nombre: 'Agosto' },
    { valor: 9, nombre: 'Septiembre' },
    { valor: 10, nombre: 'Octubre' },
    { valor: 11, nombre: 'Noviembre' },
    { valor: 12, nombre: 'Diciembre' },
  ];

  constructor(private cuotaService: CuotaService) {}

  ngOnInit(): void {
    this.getCuotas();
  }

  getCuotas(): void {
    this.cuotaService.listarTodasLasCuotas().subscribe(resp => {
      this.cuotas.set(resp);
    });
  }

  buscarCuota(nombreSocio: string): void {
    const nombre = nombreSocio.trim().normalize('NFC');

    if (!nombre) {
      this.getCuotas();
      return;
    }

    this.cuotaService.buscarCuotaSocio(nombre).subscribe({
      next: resp => this.cuotas.set(resp),
      error: error => {
        if (error.status === 404) {
          this.cuotas.set([]);
        }
      },
    });
  }

  limpiarFiltros(): void {
    this.mesSeleccionado.set(null);
    this.anioSeleccionado.set(null);
  }

  solicitarConfirmacionPago(cuota: CuotaResponseDto): void {
    this.errorPago.set('');
    this.cuotaAConfirmar.set(cuota);
  }

  cancelarConfirmacionPago(): void {
    if (!this.pagandoId()) {
      this.cuotaAConfirmar.set(null);
    }
  }

  confirmarPago(): void {
    const cuota = this.cuotaAConfirmar();
    if (!cuota || this.pagandoId()) {
      return;
    }

    this.pagandoId.set(cuota.id);
    this.errorPago.set('');

    this.cuotaService.pagarCuota(cuota.id).subscribe({
      next: cuotaActualizada => {
        this.cuotas.update(lista =>
          lista.map(c => (c.id === cuota.id ? cuotaActualizada : c))
        );
        this.pagandoId.set(null);
        this.cuotaAConfirmar.set(null);
      },
      error: response => {
        const mensaje = response.error?.mensaje
          ?? response.error?.message
          ?? (typeof response.error === 'string' ? response.error : null);

        this.pagandoId.set(null);
        this.cuotaAConfirmar.set(null);
        this.errorPago.set(mensaje ?? 'No se ha podido registrar el pago de la cuota.');
      },
    });
  }

  cerrarModalError(): void {
    this.errorPago.set('');
  }
}