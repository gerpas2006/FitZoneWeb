import { DatePipe, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { AccesoResponseDto } from '../../dto/accesoResponse.dto';
import { AccesoService } from '../../service/acceso.service';
import { KpiCard } from '../../components/kpi-card/kpi-card';
import { Paginador } from '../../components/paginador/paginador';

@Component({
  imports: [MenuAdmin, AdminHeader, DatePipe, KpiCard, Paginador],
  selector: 'app-accesos-admin-page',
  styleUrl: './accesos-admin-page.css',
  templateUrl: './accesos-admin-page.html',
})
export class AccesosAdminPage implements OnInit {
   readonly accesoService = inject(AccesoService);
   readonly platformId = inject(PLATFORM_ID);

  personasDentro = signal(0);
  aforoMaximo = signal(0);
  /** Página de accesos que se muestra en la tabla (los más recientes primero). */
  accesos = signal<AccesoResponseDto[]>([]);
  cargando = signal(false);

  // --- Paginación (la hace el servidor) ---
  pagina = signal(0);
  totalPaginas = signal(0);

  /**
   * Primera página de accesos: los KPI de "hoy" se calculan siempre sobre ella,
   * para que no cambien al moverse por las páginas de la tabla.
   */
  private readonly accesosRecientes = signal<AccesoResponseDto[]>([]);

  // Solo los accesos de hoy dentro de los más recientes
  private readonly accesosHoy = computed(() =>
    this.accesosRecientes().filter((acceso) => this.esHoy(this.fechaAcceso(acceso)))
  );

  entradasHoy = computed(() =>
    this.accesosHoy().filter((acceso) => !acceso.fechaHoraSalida).length
  );

  denegadosHoy = computed(() =>
    this.accesosHoy().filter((acceso) => !acceso.resultado).length
  );

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.cargarAforo();
      this.cargarAccesos();
    }
  }

  tipoAcceso(acceso: AccesoResponseDto): string {
    return acceso.fechaHoraSalida ? 'Salida' : 'Entrada';
  }

  fechaAcceso(acceso: AccesoResponseDto): string | null {
    return acceso.fechaHoraSalida ?? acceso.fechaHoraEntrada;
  }

   cargarAforo(): void {
    this.accesoService.contarAforo().subscribe({
      next: (aforo) => {
        this.personasDentro.set(aforo.personasDentro);
        this.aforoMaximo.set(aforo.aforoMaximo);
      },
    });
  }

  /**
   * Pide a la API una página de accesos.
   * @param pagina Número de página (empieza en 0).
   */
   cargarAccesos(pagina = 0): void {
    this.cargando.set(true);
    this.accesoService.getAccesosRecientes(pagina).subscribe({
      next: (resp) => {
        this.accesos.set(resp.content);
        this.pagina.set(resp.number);
        this.totalPaginas.set(resp.totalPages);
        if (resp.number === 0) {
          this.accesosRecientes.set(resp.content);
        }
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

   esHoy(fecha: string | null): boolean {
    if (!fecha) {
      return false;
    }

    const hoy = new Date();
    const fechaAcceso = new Date(fecha);
    return fechaAcceso.getFullYear() === hoy.getFullYear()
      && fechaAcceso.getMonth() === hoy.getMonth()
      && fechaAcceso.getDate() === hoy.getDate();
  }
}