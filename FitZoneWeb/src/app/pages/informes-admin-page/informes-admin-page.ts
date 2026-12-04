import { DecimalPipe, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { CuotaService } from '../../service/cuota.service';
import { IngresosPorMesPlanDto } from '../../dto/ingresosPorMesPlan.dto';
import { KpiCard } from '../../components/kpi-card/kpi-card';

/**
 * Informe de ingresos de un año (solo ADMIN).
 *
 * Los gráficos se dibujan solo con HTML y CSS: cada barra es un div cuya altura
 * (o anchura) es el porcentaje de su valor respecto al máximo.
 */
@Component({
  imports: [MenuAdmin, AdminHeader, DecimalPipe, KpiCard],
  selector: 'app-informes-admin-page',
  styleUrl: './informes-admin-page.css',
  templateUrl: './informes-admin-page.html',
})
export class InformesAdminPage implements OnInit {
  private readonly cuotaService = inject(CuotaService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly anio = signal(new Date().getFullYear());
  readonly ingresos = signal<IngresosPorMesPlanDto[]>([]);
  /** Plan elegido al pulsar en el gráfico de planes ('' = todos). */
  readonly planSeleccionado = signal('');
  readonly cargando = signal(false);
  readonly error = signal(false);

  private readonly nombresMeses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];

  /** Datos del plan elegido (o de todos si no hay ninguno elegido). */
  private readonly datosFiltrados = computed(() => {
    const plan = this.planSeleccionado();
    return plan ? this.ingresos().filter((i) => i.plan === plan) : this.ingresos();
  });

  /** Total ganado con la selección actual. */
  readonly total = computed(() =>
    this.datosFiltrados().reduce((suma, i) => suma + i.ingresos, 0),
  );

  /** Una barra por mes: total del mes y % respecto al mejor mes (altura de la barra). */
  readonly meses = computed(() => {
    const meses = this.nombresMeses.map((nombre, indice) => ({
      nombre,
      corto: nombre.slice(0, 3),
      total: this.datosFiltrados()
        .filter((i) => i.mes === indice + 1)
        .reduce((suma, i) => suma + i.ingresos, 0),
    }));
    const maximo = Math.max(0, ...meses.map((m) => m.total));
    return meses.map((m) => ({
      ...m,
      porcentaje: maximo ? (m.total / maximo) * 100 : 0,
      esMejor: maximo > 0 && m.total === maximo,
    }));
  });

  readonly mejorMes = computed(() => this.meses().find((m) => m.esMejor) ?? null);

  /** Media de los meses que han tenido ingresos. */
  readonly mediaMensual = computed(() => {
    const conIngresos = this.meses().filter((m) => m.total > 0).length;
    return conIngresos ? this.total() / conIngresos : 0;
  });

  /** Total de cada plan en el año (siempre sobre todos los planes), de mayor a menor. */
  readonly planes = computed(() => {
    const totales = new Map<string, number>();
    for (const i of this.ingresos()) {
      totales.set(i.plan, (totales.get(i.plan) ?? 0) + i.ingresos);
    }
    const lista = [...totales].map(([plan, total]) => ({ plan, total }))
      .sort((a, b) => b.total - a.total);
    const maximo = lista[0]?.total ?? 0;
    return lista.map((p) => ({ ...p, porcentaje: maximo ? (p.total / maximo) * 100 : 0 }));
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.cargarIngresos();
    }
  }

  /** Cambia de año con las flechas (-1 o +1). */
  moverAnio(desplazamiento: number): void {
    this.anio.update((anio) => anio + desplazamiento);
    this.cargarIngresos();
  }

  /** Al pulsar un plan se filtra el gráfico de meses; si ya estaba elegido, se quita el filtro. */
  elegirPlan(plan: string): void {
    this.planSeleccionado.update((actual) => (actual === plan ? '' : plan));
  }

  cargarIngresos(): void {
    this.cargando.set(true);
    this.error.set(false);
    this.planSeleccionado.set('');

    this.cuotaService.obtenerIngresos(this.anio()).subscribe({
      next: (datos) => {
        this.ingresos.set(datos);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }
}
