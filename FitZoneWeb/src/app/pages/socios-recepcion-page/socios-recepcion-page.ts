import { Component, OnInit, signal } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';
import { SocioService } from '../../service/socio.service';
import { PlanService } from '../../service/plan.service';
import { SocioFiltradoDto } from '../../dto/socioFiltrado.dto';
import { SocioResponseDto } from '../../dto/socioResponse.dto';
import { PlanResponseDto } from '../../dto/planResponse.dto';
import { RegistroPage } from '../registro-page/registro-page';
import { formatearFecha } from '../../utils/formatear-fecha';
import { Paginador } from '../../components/paginador/paginador';

@Component({
  imports: [MenuRecepcion, AdminHeader, RegistroPage, Paginador],
  selector: 'app-socios-recepcion-page',
  styleUrl: './socios-recepcion-page.css',
  templateUrl: './socios-recepcion-page.html',
})
export class SociosRecepcionPage implements OnInit{
  /** Se expone la función para poder usarla en la plantilla. */
  readonly formatearFecha = formatearFecha;

  listaSocios = signal<SocioResponseDto[]>([]);
  planes = signal<PlanResponseDto[]>([]);
  filtrosAbiertos = signal(false);
  registroAbierto = signal(false);

  // --- Paginación (la hace el servidor) ---
  readonly tamanioPagina = 10;
  pagina = signal(0);
  totalPaginas = signal(0);
  totalSocios = signal(0);
  cargando = signal(false);
  /** Filtro aplicado; se mantiene al cambiar de página. */
  private filtroActual: SocioFiltradoDto = {};

  constructor(
    private socioService: SocioService,
    private planService: PlanService,
  ) {}

  crearSocio(): void {
    this.registroAbierto.set(true);
  }

  cerrarRegistro(): void {
    this.registroAbierto.set(false);
  }

  registroCompletado(): void {
    this.getSocios();
  }
  
  ngOnInit(): void {
    this.getSocios();
    this.getPlanes();
  }


  /** Carga la primera página de socios sin filtros. */
  getSocios(): void {
    this.filtroActual = {};
    this.cargarPagina(0);
  }

  /**
   * Pide a la API una página de socios con el filtro actual
   * (página, tamaño y filtros van como parámetros de la URL).
   * @param pagina Número de página (empieza en 0).
   */
  cargarPagina(pagina: number): void {
    this.cargando.set(true);
    this.socioService.filtrar(this.filtroActual, pagina, this.tamanioPagina).subscribe({
      next: resp => {
        this.listaSocios.set(resp.content);
        this.pagina.set(resp.number);
        this.totalPaginas.set(resp.totalPages);
        this.totalSocios.set(resp.totalElements);
        this.cargando.set(false);
      },
      error: () => {
        this.listaSocios.set([]);
        this.totalPaginas.set(0);
        this.totalSocios.set(0);
        this.cargando.set(false);
      },
    });
  }

  /**
   * Muestra el resultado de una búsqueda rápida (no paginada):
   * se oculta el paginador porque todo el resultado cabe en la lista.
   */
  private mostrarResultadoBusqueda(socios: SocioResponseDto[]): void {
    this.listaSocios.set(socios);
    this.totalSocios.set(socios.length);
    this.totalPaginas.set(0);
  }

  getPlanes(): void {
    this.planService.listarPlanes().subscribe(resp => {
      this.planes.set(resp);
    });
  }

  alternarFiltros(): void {
    this.filtrosAbiertos.update(abiertos => !abiertos);
  }

  // Búsqueda rápida: si parece un DNI busca por DNI, si no por nombre
  buscarRapido(termino: string): void {
    const valor = termino.trim();
    if (!valor) {
      this.getSocios();
      return;
    }

    if (/^\d{8}[A-Za-z]$/.test(valor)) {
      this.socioService.buscarPorDni(valor.toUpperCase()).subscribe({
        next: socio => this.mostrarResultadoBusqueda([socio]),
        error: () => this.mostrarResultadoBusqueda([]),
      });
      return;
    }

    this.socioService.buscarPorNombre(valor).subscribe({
      next: socios => this.mostrarResultadoBusqueda(socios),
      error: () => this.mostrarResultadoBusqueda([]),
    });
  }

  filtrarSocios(
    estado: string,
    fechaInicio: string,
    fechaFin: string,
    planId: string,
    nombre: string,
    dni: string,
  ): void {
    const filtro: SocioFiltradoDto = {
      estado: estado || undefined,
      fechaInicio: fechaInicio || undefined,
      fechaFin: fechaFin || undefined,
      planId: planId.trim() || undefined,
      nombre: nombre.trim() || undefined,
      dni: dni.trim() || undefined,
    };

    // Al cambiar el filtro se vuelve a la primera página
    this.filtroActual = filtro;
    this.cargarPagina(0);
  }
}
