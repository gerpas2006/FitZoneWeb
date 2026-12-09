import { CommonModule } from '@angular/common';
import { Component, computed, OnInit, signal } from '@angular/core';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { CuotaResponseDto } from '../../dto/cuotaResponse.dto';
import { CuotaService } from '../../service/cuota.service';
import { GenerarCuotasResponse } from '../../dto/generarCuotasResponse.dto';
import { KpiCard } from '../../components/kpi-card/kpi-card';
import { Paginador } from '../../components/paginador/paginador';
import { crearPaginacion, TAM_TODO } from '../../utils/paginacion';

@Component({
  imports: [CommonModule, MenuAdmin, AdminHeader, KpiCard, Paginador],
  selector: 'app-cuotas-admin-page',
  styleUrl: './cuotas-admin-page.css',
  templateUrl: './cuotas-admin-page.html',
})
export class CuotasAdminPage implements OnInit {
  readonly meses = [
    { valor: 1, nombre: 'Enero' }, { valor: 2, nombre: 'Febrero' },
    { valor: 3, nombre: 'Marzo' }, { valor: 4, nombre: 'Abril' },
    { valor: 5, nombre: 'Mayo' }, { valor: 6, nombre: 'Junio' },
    { valor: 7, nombre: 'Julio' }, { valor: 8, nombre: 'Agosto' },
    { valor: 9, nombre: 'Septiembre' }, { valor: 10, nombre: 'Octubre' },
    { valor: 11, nombre: 'Noviembre' }, { valor: 12, nombre: 'Diciembre' },
  ];
  readonly cuotas = signal<CuotaResponseDto[]>([]);
  readonly mesFiltro = signal(new Date().getMonth() + 1);
  readonly anioFiltro = signal(new Date().getFullYear());
  readonly mesGeneracion = signal(new Date().getMonth() + 1);
  readonly anioGeneracion = signal(new Date().getFullYear());
  readonly busqueda = signal('');
  readonly cargando = signal(false);
  readonly generando = signal(false);
  readonly error = signal(false);
  readonly errorGeneracion = signal('');
  readonly mensajeGeneracion = signal<GenerarCuotasResponse | null>(null);

// Signals de pago
  readonly pagandoId = signal<string | null>(null);
  readonly errorPago = signal('');
  readonly cuotaAConfirmar = signal<CuotaResponseDto | null>(null);

  // Solo se puede generar el mes actual o el siguiente
  readonly puedeGenerar = computed(() =>
    this.periodoPermitido(this.mesGeneracion(), this.anioGeneracion())
  );

  readonly cuotasFiltradas = computed(() => {
    const termino = this.busqueda().trim().toLocaleLowerCase();
    return this.cuotas().filter(cuota => {
      const coincidePeriodo = cuota.mes === this.mesFiltro() && cuota.anio === this.anioFiltro();
      const nombre = `${cuota.nombreSocio} ${cuota.apellidoSocio}`.toLocaleLowerCase();
      return coincidePeriodo && (!termino || nombre.includes(termino) || cuota.dniSocio.toLocaleLowerCase().includes(termino));
    });
  });

  readonly pagadas = computed(() => this.cuotasFiltradas().filter(cuota => cuota.estadoCuota.toLocaleLowerCase() === 'pagada').length);
  readonly pendientes = computed(() => this.cuotasFiltradas().length - this.pagadas());

  // --- Paginación (en el cliente) ---
  // Se traen todas las cuotas y se pagina DESPUÉS de filtrar por mes y año.
  // Si se paginara en el servidor, una página podía quedarse vacía porque
  // sus cuotas eran de otro mes (por ejemplo, la página 3 no mostraba nada).
  readonly paginacion = crearPaginacion(this.cuotasFiltradas);

  constructor(private cuotaService: CuotaService) {}

  ngOnInit(): void {
    this.cargarCuotas();
  }

  nombreMes(mes: number): string {
    return this.meses.find(m => m.valor === mes)?.nombre ?? String(mes);
  }

  // Diferencia en meses entre el periodo elegido y el mes actual
  // (0 = este mes, 1 = el siguiente, -1 = el anterior...)
  private mesesDesdeHoy(mes: number, anio: number): number {
    const ahora = new Date();
    const actual = ahora.getFullYear() * 12 + ahora.getMonth();
    const elegido = anio * 12 + (mes - 1);
    return elegido - actual;
  }

  periodoPermitido(mes: number, anio: number): boolean {
    const diferencia = this.mesesDesdeHoy(mes, anio);
    return diferencia >= 0 && diferencia <= 1;
  }

  /**
   * Pide a la API todas las cuotas o, si hay búsqueda, todas las de ese socio.
   * La paginación se hace después en el cliente, sobre la lista ya filtrada.
   */
  cargarCuotas(): void {
    const termino = this.busqueda();
    const peticion = termino
      ? this.cuotaService.buscarCuotaSocio(termino, 0, TAM_TODO)
      : this.cuotaService.listarTodasLasCuotas(0, TAM_TODO);

    this.cargando.set(true);
    this.error.set(false);
    peticion.subscribe({
      next: resp => {
        this.cuotas.set(resp.content);
        this.cargando.set(false);
      },
      error: () => {
        this.cuotas.set([]);
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }

  /** Busca por nombre de socio (vacío = todas) y vuelve a la primera página. */
  buscarCuota(nombre: string): void {
    this.busqueda.set(nombre.trim().normalize('NFC'));
    this.paginacion.reiniciar();
    this.cargarCuotas();
  }

  generarCuotas(): void {
    if (!this.puedeGenerar()) {
      return;
    }

    this.generando.set(true);
    this.mensajeGeneracion.set(null);
    this.errorGeneracion.set('');
    this.cuotaService.generarCuotas(this.mesGeneracion(), this.anioGeneracion()).subscribe({
      next: respuesta => {
        this.mensajeGeneracion.set(respuesta);
        this.generando.set(false);
        this.cargarCuotas();
      },
      error: response => {
        const mensaje = response.error?.mensaje
          ?? response.error?.message
          ?? (typeof response.error === 'string' ? response.error : null);

        this.errorGeneracion.set(
          mensaje ?? (response.status === 409
            ? 'Las cuotas de este periodo ya se han generado.'
            : 'No se han podido generar las cuotas.')
        );
      this.generando.set(false);
      },
    });
  }

  cambiarMesFiltro(mes: string): void {
    this.mesFiltro.set(Number(mes));
    this.paginacion.reiniciar();
  }

  cambiarAnioFiltro(anio: string): void {
    this.anioFiltro.set(Number(anio));
    this.paginacion.reiniciar();
  }

  /** Vuelve al mes y año actuales y quita la búsqueda por socio. */
  limpiarFiltros(): void {
    const hoy = new Date();
    this.mesFiltro.set(hoy.getMonth() + 1);
    this.anioFiltro.set(hoy.getFullYear());
    this.paginacion.reiniciar();
    // Solo se vuelve a pedir a la API si había una búsqueda aplicada
    if (this.busqueda()) {
      this.busqueda.set('');
      this.cargarCuotas();
    }
  }

  cambiarMesGeneracion(mes: string): void {
    this.mesGeneracion.set(Number(mes));
  }

  cambiarAnioGeneracion(anio: string): void {
    this.anioGeneracion.set(Number(anio));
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