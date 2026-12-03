import { Component, OnInit, computed, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { UpperCasePipe } from '@angular/common';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { KpiCard } from '../../components/kpi-card/kpi-card';
import { EstadoCarga } from '../../components/estado-carga/estado-carga';
import { SocioService } from '../../service/socio.service';
import { SocioMorosoResponseDto } from '../../dto/socioMoroso.dto';

/**
 * Página de socios morosos (solo ADMIN).
 *
 * Antes era una tarjeta al final de la página de Cuotas; se ha separado en su propia
 * página del menú para que se vea sin tener que bajar y no se mezcle con el cobro de cuotas.
 * Muestra los socios con cuotas pendientes del mes y año elegidos.
 */
@Component({
  imports: [MenuAdmin, AdminHeader, KpiCard, EstadoCarga, UpperCasePipe],
  selector: 'app-morosos-admin-page',
  // Reutiliza los estilos de la página de cuotas (tarjetas, listas, filtros) y añade los suyos
  styleUrls: ['../cuotas-admin-page/cuotas-admin-page.css', './morosos-admin-page.css'],
  templateUrl: './morosos-admin-page.html',
})
export class MorososAdminPage implements OnInit {
  readonly meses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];

  // --- Periodo consultado (por defecto, el mes actual) ---
  readonly mes = signal(new Date().getMonth() + 1);
  readonly anio = signal(new Date().getFullYear());

  // --- Estado de la petición ---
  readonly morosos = signal<SocioMorosoResponseDto[]>([]);
  readonly cargando = signal(false);
  readonly error = signal('');

  /** Texto para filtrar la lista por nombre o DNI (se filtra en cliente). */
  readonly busqueda = signal('');

  /** Morosos que coinciden con la búsqueda, ordenados de más a menos cuotas pendientes. */
  readonly morososFiltrados = computed(() => {
    const termino = this.busqueda().trim().toLocaleLowerCase();
    return this.morosos()
      .filter(moroso =>
        !termino ||
        `${moroso.nombre} ${moroso.apellidos}`.toLocaleLowerCase().includes(termino) ||
        moroso.dni.toLocaleLowerCase().includes(termino),
      )
      .sort((a, b) => b.cuotasPendientes - a.cuotasPendientes);
  });

  /** Suma de todas las cuotas pendientes de los morosos (reduce). */
  readonly totalCuotasPendientes = computed(() =>
    this.morosos().reduce((total, moroso) => total + moroso.cuotasPendientes, 0),
  );

  constructor(private socioService: SocioService) {}

  ngOnInit(): void {
    this.cargarMorosos();
  }

  /** Pide a la API los morosos del periodo elegido (mes y año van como parámetros de la URL). */
  cargarMorosos(): void {
    this.cargando.set(true);
    this.error.set('');
    this.socioService.listarMorosos(this.mes(), this.anio()).subscribe({
      next: morosos => {
        this.morosos.set(morosos);
        this.cargando.set(false);
      },
      error: (response: HttpErrorResponse) => {
        this.morosos.set([]);
        // El backend devuelve 404 cuando no hay morosos en el periodo: no es un error
        if (response.status !== 404) {
          this.error.set('No se han podido cargar los socios morosos.');
        }
        this.cargando.set(false);
      },
    });
  }

  cambiarMes(mes: string): void {
    this.mes.set(Number(mes));
    this.cargarMorosos();
  }

  cambiarAnio(anio: string): void {
    const valor = Number(anio);
    if (Number.isInteger(valor) && valor > 2000) {
      this.anio.set(valor);
      this.cargarMorosos();
    }
  }

  /** Nombre del mes a partir de su número (1 = Enero). */
  nombreMes(mes: number): string {
    return this.meses[mes - 1] ?? String(mes);
  }
}
