import { CommonModule } from '@angular/common';
import { Component, computed, OnInit, signal, inject } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { UsuarioService } from '../../service/usuario.service';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';
import { CuotaResponseDto } from '../../dto/cuotaResponse.dto';
import { CuotaService } from '../../service/cuota.service';
import { Paginador } from '../../components/paginador/paginador';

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

  // --- Paginación (la hace el servidor) ---
  pagina = signal(0);
  totalPaginas = signal(0);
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
    this.cargarPagina(0);
  }

  /** Busca las cuotas de un socio por nombre y muestra la primera página. */
  buscarCuota(nombreSocio: string): void {
    this.terminoBusqueda = nombreSocio.trim().normalize('NFC');
    this.cargarPagina(0);
  }

  /**
   * Pide a la API una página: de todas las cuotas o de la búsqueda actual.
   * @param pagina Número de página (empieza en 0).
   */
  cargarPagina(pagina: number): void {
    const peticion = this.terminoBusqueda
      ? this.cuotaService.buscarCuotaSocio(this.terminoBusqueda, pagina)
      : this.cuotaService.listarTodasLasCuotas(pagina);

    this.cargando.set(true);
    peticion.subscribe({
      next: resp => {
        this.cuotas.set(resp.content);
        this.pagina.set(resp.number);
        this.totalPaginas.set(resp.totalPages);
        this.totalCuotas.set(resp.totalElements);
        this.cargando.set(false);
      },
      error: () => {
        this.cuotas.set([]);
        this.totalPaginas.set(0);
        this.totalCuotas.set(0);
        this.cargando.set(false);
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