import { DatePipe, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { AccesoResponseDto } from '../../dto/accesoResponse.dto';
import { AccesoService } from '../../service/acceso.service';
import { KpiCard } from '../../components/kpi-card/kpi-card';

@Component({
  imports: [MenuAdmin, AdminHeader, DatePipe, KpiCard],
  selector: 'app-accesos-admin-page',
  styleUrl: './accesos-admin-page.css',
  templateUrl: './accesos-admin-page.html',
})
export class AccesosAdminPage implements OnInit {
   readonly accesoService = inject(AccesoService);
   readonly platformId = inject(PLATFORM_ID);

  personasDentro = signal(0);
  aforoMaximo = signal(0);
  accesos = signal<AccesoResponseDto[]>([]);
  cargando = signal(false);

  // Solo los accesos de hoy, ordenados del más reciente al más antiguo
  accesosHoy = computed(() =>
    this.accesos()
      .filter((acceso) => this.esHoy(this.fechaAcceso(acceso)))
      .sort((a, b) => this.timestamp(b) - this.timestamp(a))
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

   timestamp(acceso: AccesoResponseDto): number {
    const fecha = this.fechaAcceso(acceso);
    return fecha ? new Date(fecha).getTime() : 0;
  }

   cargarAforo(): void {
    this.accesoService.contarAforo().subscribe({
      next: (aforo) => {
        this.personasDentro.set(aforo.personasDentro);
        this.aforoMaximo.set(aforo.aforoMaximo);
      },
    });
  }

   cargarAccesos(): void {
    this.cargando.set(true);
    this.accesoService.getAccesosRecientes().subscribe({
      next: (accesos) => {
        this.accesos.set(accesos);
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