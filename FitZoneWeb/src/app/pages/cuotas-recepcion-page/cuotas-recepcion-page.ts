import { CommonModule } from '@angular/common';
import { Component, computed, OnInit, signal, inject } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { UsuarioService } from '../../service/usuario.service';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';
import { CuotaResponseDto } from '../../dto/cuotaResponse.dto';
import { CuotaService } from '../../service/cuota.service';
import { Paginador } from '../../components/paginador/paginador';
import { crearPaginacion, TAM_TODO } from '../../utils/paginacion';

@Component({
  imports: [MenuAdmin, CommonModule, MenuRecepcion, AdminHeader, Paginador],
  selector: 'app-cuotas-recepcion-page',
  styleUrl: './cuotas-recepcion-page.css',
  templateUrl: './cuotas-recepcion-page.html',
})
export class CuotasRecepcionPage implements OnInit {
  /** El menú lateral cambia según el rol (la página la usan ADMIN y RECEPCION). */
  protected readonly esAdmin = inject(UsuarioService).tieneRol('ADMIN');

  cuotas = signal<CuotaResponseDto[]>([]);

  totalCuotas = signal(0);
  cargando = signal(false);
  /** Nombre buscado; vacío = todas las cuotas. Se mantiene al cambiar de página. */
  private terminoBusqueda = '';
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

  // --- Paginación (en el cliente) ---
  // Se traen todas las cuotas y se pagina DESPUÉS de filtrar por mes y año,
  // para que ninguna página se quede vacía por tener cuotas de otro periodo.
  readonly paginacion = crearPaginacion(this.cuotasFiltradas);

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

  /** Carga la primera página de todas las cuotas (sin búsqueda). */
  getCuotas(): void {
    this.terminoBusqueda = '';
    this.cargarCuotas();
  }

  /** Busca las cuotas de un socio por nombre y muestra la primera página. */
  buscarCuota(nombreSocio: string): void {
    this.terminoBusqueda = nombreSocio.trim().normalize('NFC');
    this.cargarCuotas();
  }

  /**
   * Pide a la API todas las cuotas o todas las de la búsqueda actual.
   * La paginación se hace después en el cliente, sobre la lista ya filtrada.
   */
  private cargarCuotas(): void {
    const peticion = this.terminoBusqueda
      ? this.cuotaService.buscarCuotaSocio(this.terminoBusqueda, 0, TAM_TODO)
      : this.cuotaService.listarTodasLasCuotas(0, TAM_TODO);

    this.paginacion.reiniciar();
    this.cargando.set(true);
    peticion.subscribe({
      next: resp => {
        this.cuotas.set(resp.content);
        this.totalCuotas.set(resp.totalElements);
        this.cargando.set(false);
      },
      error: () => {
        this.cuotas.set([]);
        this.totalCuotas.set(0);
        this.cargando.set(false);
      },
    });
  }

  /** Quita el mes, el año y la búsqueda por socio. */
  limpiarFiltros(): void {
    this.mesSeleccionado.set(null);
    this.anioSeleccionado.set(null);
    this.paginacion.reiniciar();
    // Solo se vuelve a pedir a la API si había una búsqueda aplicada
    if (this.terminoBusqueda) {
      this.getCuotas();
    }
  }

  cambiarMes(valor: string): void {
    this.mesSeleccionado.set(valor ? Number(valor) : null);
    this.paginacion.reiniciar();
  }

  cambiarAnio(valor: string): void {
    this.anioSeleccionado.set(valor ? Number(valor) : null);
    this.paginacion.reiniciar();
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