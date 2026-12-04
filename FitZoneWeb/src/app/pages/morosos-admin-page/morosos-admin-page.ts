import { Component, OnInit, computed, signal, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { UpperCasePipe } from '@angular/common';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';
import { UsuarioService } from '../../service/usuario.service';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { KpiCard } from '../../components/kpi-card/kpi-card';
import { EstadoCarga } from '../../components/estado-carga/estado-carga';
import { Paginador } from '../../components/paginador/paginador';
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
  imports: [MenuRecepcion, MenuAdmin, AdminHeader, KpiCard, EstadoCarga, UpperCasePipe, Paginador],
  selector: 'app-morosos-admin-page',
  // Reutiliza los estilos de la página de cuotas (tarjetas, listas, filtros) y añade los suyos
  styleUrls: ['../cuotas-admin-page/cuotas-admin-page.css', './morosos-admin-page.css'],
  templateUrl: './morosos-admin-page.html',
})
export class MorososAdminPage implements OnInit {
  /** El menú lateral cambia según el rol (la página la usan ADMIN y RECEPCION). */
  protected readonly esAdmin = inject(UsuarioService).tieneRol('ADMIN');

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

  // --- Paginación (la hace el servidor) ---
  readonly pagina = signal(0);
  readonly totalPaginas = signal(0);
  /** Total de socios morosos del periodo (de todas las páginas). */
  readonly totalMorosos = signal(0);

  /** Texto para filtrar la página por nombre o DNI (se filtra en cliente). */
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

  /** Suma de las cuotas pendientes de los morosos de esta página (reduce). */
  readonly totalCuotasPendientes = computed(() =>
    this.morosos().reduce((total, moroso) => total + moroso.cuotasPendientes, 0),
  );

  constructor(private socioService: SocioService) {}

  ngOnInit(): void {
    this.cargarMorosos();
  }

  /**
   * Pide a la API una página de morosos del periodo elegido
   * (mes, año, página y tamaño van como parámetros de la URL).
   * @param pagina Número de página (empieza en 0).
   */
  cargarMorosos(pagina = 0): void {
    this.cargando.set(true);
    this.error.set('');
    this.socioService.listarMorosos(this.mes(), this.anio(), pagina).subscribe({
      next: resp => {
        this.morosos.set(resp.content);
        this.pagina.set(resp.number);
        this.totalPaginas.set(resp.totalPages);
        this.totalMorosos.set(resp.totalElements);
        this.cargando.set(false);
      },
      error: (_response: HttpErrorResponse) => {
        this.morosos.set([]);
        this.totalPaginas.set(0);
        this.totalMorosos.set(0);
        this.error.set('No se han podido cargar los socios morosos.');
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
