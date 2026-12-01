import { CommonModule } from '@angular/common';
import { Component, computed, OnInit, signal } from '@angular/core';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { CuotaResponseDto } from '../../dto/cuotaResponse.dto';
import { CuotaService } from '../../service/cuota.service';
import { GenerarCuotasResponse } from '../../dto/generarCuotasResponse.dto';
import { SocioService } from '../../service/socio.service';
import { SocioMorosoResponseDto } from '../../dto/socioMoroso.dto';

@Component({
  imports: [CommonModule, MenuAdmin, AdminHeader],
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
  // Signals de socios morosos
  readonly morosos = signal<SocioMorosoResponseDto[]>([]);
  readonly cargandoMorosos = signal(false);
  readonly errorMorosos = signal(false);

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

  constructor(
    private cuotaService: CuotaService,
    private socioService: SocioService,
  ) {}

  ngOnInit(): void {
    this.cargarCuotas();
    this.cargarMorosos();
  }

  cargarMorosos(): void {
    this.cargandoMorosos.set(true);
    this.errorMorosos.set(false);
    this.socioService.listarMorosos(this.mesFiltro(), this.anioFiltro()).subscribe({
      next: morosos => {
        this.morosos.set(morosos);
        this.cargandoMorosos.set(false);
      },
      error: response => {
        // El backend devuelve 404 cuando no hay morosos en el periodo
        this.morosos.set([]);
        this.errorMorosos.set(response.status !== 404);
        this.cargandoMorosos.set(false);
      },
    });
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

  cargarCuotas(): void {
    this.cargando.set(true);
    this.error.set(false);
    this.cuotaService.listarTodasLasCuotas().subscribe({
      next: cuotas => {
        this.cuotas.set(cuotas);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }

  buscarCuota(nombre: string): void {
    const termino = nombre.trim().normalize('NFC');
    this.busqueda.set(termino);

    if (!termino) {
      this.cargarCuotas();
      return;
    }

    this.cargando.set(true);
    this.cuotaService.buscarCuotaSocio(termino).subscribe({
      next: cuotas => {
        this.cuotas.set(cuotas);
        this.cargando.set(false);
      },
      error: response => {
        this.cuotas.set(response.status === 404 ? [] : this.cuotas());
        this.error.set(response.status !== 404);
        this.cargando.set(false);
      },
    });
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
        this.cargarMorosos();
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
    this.cargarMorosos();
  }

  cambiarAnioFiltro(anio: string): void {
    this.anioFiltro.set(Number(anio));
    this.cargarMorosos();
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
        this.cargarMorosos();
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