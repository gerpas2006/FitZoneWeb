import { CommonModule } from '@angular/common';
import { Component, computed, OnInit, signal } from '@angular/core';
import { CuotaResponseDto } from '../../dto/cuotaResponse.dto';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuSocio } from '../../layouts/menu-socio/menu-socio';
import { CuotaService } from '../../service/cuota.service';
import { KpiCard } from '../../components/kpi-card/kpi-card';
import { EstadoCarga } from '../../components/estado-carga/estado-carga';

@Component({
  imports: [CommonModule, MenuSocio, AdminHeader, KpiCard, EstadoCarga],
  selector: 'app-cuotas-socio-page',
  styleUrl: './cuotas-socio-page.css',
  templateUrl: './cuotas-socio-page.html',
})
export class CuotasSocioPage implements OnInit {
  readonly filtroEstado = signal<'todas' | 'pagada' | 'pendiente'>('todas');
  readonly cuotas = signal<CuotaResponseDto[]>([]);
  readonly cargando = signal(false);
  readonly error = signal(false);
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

  cargarCuotas(): void {
    this.cargando.set(true);
    this.error.set(false);
    this.cuotaService.listarMisCuotas().subscribe({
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

  formatearPeriodo(mes: number, anio: number): string {
    const periodo = new Date(anio, mes - 1).toLocaleDateString('es-ES', {
      month: 'long',
      year: 'numeric',
    });
    return periodo.charAt(0).toLocaleUpperCase('es-ES') + periodo.slice(1);
  }
}
