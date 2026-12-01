import { Component, OnInit, signal } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';
import { SocioService } from '../../service/socio.service';
import { PlanService } from '../../service/plan.service';
import { SocioFiltradoDto } from '../../dto/socioFiltrado.dto';
import { SocioResponseDto } from '../../dto/socioResponse.dto';
import { PlanResponseDto } from '../../dto/planResponse.dto';
import { RegistroPage } from '../registro-page/registro-page';

@Component({
  imports: [MenuRecepcion, AdminHeader, RegistroPage],
  selector: 'app-socios-recepcion-page',
  styleUrl: './socios-recepcion-page.css',
  templateUrl: './socios-recepcion-page.html',
})
export class SociosRecepcionPage implements OnInit{

  listaSocios = signal<SocioResponseDto[]>([]);
  planes = signal<PlanResponseDto[]>([]);
  filtrosAbiertos = signal(false);
  registroAbierto = signal(false);
  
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


  getSocios(): void {
    this.socioService.getSocios().subscribe(resp => {
      this.listaSocios.set(resp);
    });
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
        next: socio => this.listaSocios.set([socio]),
        error: () => this.listaSocios.set([]),
      });
      return;
    }

    this.socioService.buscarPorNombre(valor).subscribe({
      next: socios => this.listaSocios.set(socios),
      error: () => this.listaSocios.set([]),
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

    this.socioService.filtrar(filtro).subscribe(resp => {
      this.listaSocios.set(resp.content);
    });
  }
}
