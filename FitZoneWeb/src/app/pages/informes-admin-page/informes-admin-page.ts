import { DecimalPipe, UpperCasePipe, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { CuotaService } from '../../service/cuota.service';
import { IngresosPorMesPlanDto } from '../../dto/ingresosPorMesPlan.dto';
import { KpiCard } from '../../components/kpi-card/kpi-card';

@Component({
  imports: [MenuAdmin, AdminHeader, DecimalPipe, UpperCasePipe, KpiCard],
  selector: 'app-informes-admin-page',
  styleUrl: './informes-admin-page.css',
  templateUrl: './informes-admin-page.html',
})
export class InformesAdminPage implements OnInit {
  private readonly cuotaService = inject(CuotaService);
  private readonly platformId = inject(PLATFORM_ID);

  anio = signal(new Date().getFullYear());
  ingresos = signal<IngresosPorMesPlanDto[]>([]);
  planSeleccionado = signal('');   // '' = todos los planes
  cargando = signal(false);
  error = signal(false);

  private readonly nombresMeses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];

  // Planes distintos que aparecen en los datos (para el desplegable)
  planes = computed(() => [...new Set(this.ingresos().map((i) => i.plan))]);

  // Datos del plan elegido (o todos si no hay ninguno elegido)
  datosFiltrados = computed(() => {
    const plan = this.planSeleccionado();
    return plan ? this.ingresos().filter((i) => i.plan === plan) : this.ingresos();
  });

  // Total ganado con la selección actual
  total = computed(() =>
    this.datosFiltrados().reduce((suma, i) => suma + i.ingresos, 0)
  );

  // Una fila por mes, con su total y el % respecto al mejor mes (para la barrita)
  filas = computed(() => {
    const meses = this.nombresMeses.map((nombre, indice) => ({
      nombre,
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

  // Mes en el que más se ha ganado con la selección actual
  mejorMes = computed(() => this.filas().find((f) => f.esMejor) ?? null);

  // Plan que más ha ganado en todo el año (siempre sobre todos los planes)
  planTop = computed(() => {
    let mejor: { plan: string; total: number } | null = null;
    for (const plan of this.planes()) {
      const total = this.ingresos()
        .filter((i) => i.plan === plan)
        .reduce((suma, i) => suma + i.ingresos, 0);
      if (!mejor || total > mejor.total) {
        mejor = { plan, total };
      }
    }
    return mejor;
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.cargarIngresos();
    }
  }

  cambiarAnio(valor: string): void {
    const anio = Number(valor);
    if (anio > 0) {
      this.anio.set(anio);
      this.cargarIngresos();
    }
  }

  cambiarPlan(valor: string): void {
    this.planSeleccionado.set(valor);
  }

  cargarIngresos(): void {
    this.cargando.set(true);
    this.error.set(false);

    this.cuotaService.obtenerIngresos(this.anio()).subscribe({
      next: (datos) => {
        this.ingresos.set(datos);
        // Si el plan elegido no existe en este año, volvemos a "todos"
        if (!this.planes().includes(this.planSeleccionado())) {
          this.planSeleccionado.set('');
        }
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }
}