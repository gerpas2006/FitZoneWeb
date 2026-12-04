import { CommonModule } from '@angular/common';
import { Component, computed, OnInit, signal } from '@angular/core';
import { CuotaResponseDto } from '../../dto/cuotaResponse.dto';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuSocio } from '../../layouts/menu-socio/menu-socio';
import { CuotaService } from '../../service/cuota.service';
import { KpiCard } from '../../components/kpi-card/kpi-card';
import { EstadoCarga } from '../../components/estado-carga/estado-carga';
import { Paginador } from '../../components/paginador/paginador';

@Component({
  imports: [CommonModule, MenuSocio, AdminHeader, KpiCard, EstadoCarga, Paginador],
  selector: 'app-cuotas-socio-page',
  styleUrl: './cuotas-socio-page.css',
  templateUrl: './cuotas-socio-page.html',
})
export class CuotasSocioPage implements OnInit {
  readonly filtroEstado = signal<'todas' | 'pagada' | 'pendiente'>('todas');
  readonly cuotas = signal<CuotaResponseDto[]>([]);
  readonly cargando = signal(false);
  readonly error = signal(false);

  // --- Paginación (la hace el servidor) ---
  readonly pagina = signal(0);
  readonly totalPaginas = signal(0);
  /** Total de cuotas del socio (de todas las páginas). */
  readonly totalCuotas = signal(0);

  // Pagadas y pendientes se cuentan sobre la página que se está viendo
  readonly pagadas = computed(() =>
    this.cuotas().filter(cuota => cuota.estadoCuota.toLowerCase() === 'pagada').length
  );
  readonly pendientes = computed(() => this.cuotas().length - this.pagadas());
  readonly cuotasOrdenadas = computed(() => {
    const cuotasOrdenadas = [...this.cuotas()].sort((a, b) => b.anio - a.anio || b.mes - a.mes);
    const filtro = this.filtroEstado();
    return filtro === 'todas'
      ? cuotasOrdenadas
      : cuotasOrdenadas.filter(cuota => cuota.estadoCuota.toLowerCase() === filtro);
  });

  constructor(private cuotaService: CuotaService) {}

  ngOnInit(): void {
    this.cargarCuotas();
  }

  /**
   * Pide a la API una página de cuotas del socio (las más recientes primero).
   * @param pagina Número de página (empieza en 0).
   */
  cargarCuotas(pagina = 0): void {
    this.cargando.set(true);
    this.error.set(false);
    this.cuotaService.listarMisCuotas(pagina).subscribe({
      next: resp => {
        this.cuotas.set(resp.content);
        this.pagina.set(resp.number);
        this.totalPaginas.set(resp.totalPages);
        this.totalCuotas.set(resp.totalElements);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }

  formatearPeriodo(mes: number, anio: number): string {
    const periodo = new Date(anio, mes - 1).toLocaleDateString('es-ES', {
      month: 'long',
      year: 'numeric',
    });
    return periodo.charAt(0).toLocaleUpperCase('es-ES') + periodo.slice(1);
  }
}
