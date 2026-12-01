import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { SocioService } from '../../service/socio.service';
import { PlanService } from '../../service/plan.service';
import { SocioFiltradoDto } from '../../dto/socioFiltrado.dto';
import { SocioEditarDto } from '../../dto/socioEditar.dto';
import { SocioResponseDto } from '../../dto/socioResponse.dto';
import { PlanResponseDto } from '../../dto/planResponse.dto';
import { CuotaResponseDto } from '../../dto/cuotaResponse.dto';
import { RegistroPage } from '../registro-page/registro-page';

@Component({
  imports: [MenuAdmin, AdminHeader, FormsModule, RegistroPage],
  selector: 'app-socio-admin-page',
  styleUrl: './socio-admin-page.css',
  templateUrl: './socio-admin-page.html',
})
export class SocioAdminPage implements OnInit {
  listaSocios = signal<SocioResponseDto[]>([]);
  planes = signal<PlanResponseDto[]>([]);
  filtrosAbiertos = signal(false);
  fichaAbierta = signal(false);
  edicionAbierta = signal(false);
  registroAbierto = signal<'socio' | 'usuario' | null>(null);
  socioSeleccionado = signal<SocioResponseDto | null>(null);
  cuotasSocio = signal<CuotaResponseDto[]>([]);
  paginaCuotas = signal(0);
  totalPaginasCuotas = signal(0);
  cargandoCuotas = signal(false);
  datosEdicion: SocioEditarDto = {
    email: '',
    telefono: '',
    matricula: '',
    planId: '',
  };

  constructor(
    private socioService: SocioService,
    private planService: PlanService,
  ) {}

  crearSocio(): void {
    this.registroAbierto.set('socio');
  }

  crearUsuario(): void {
    this.registroAbierto.set('usuario');
  }

  cerrarRegistro(): void {
    this.registroAbierto.set(null);
  }

  registroCompletado(): void {
    this.listarSocios();
    this.listarPlanes();
  }

  ngOnInit(): void {
    this.listarSocios();
    this.listarPlanes();
  }

  listarSocios(): void {
    this.socioService.getSocios().subscribe(socios => {
      this.listaSocios.set(socios);
    });
  }

  listarPlanes(): void {
    this.planService.listarPlanes().subscribe(planes => {
      this.planes.set(planes);
    });
  }

  alternarFiltros(): void {
    this.filtrosAbiertos.update(abiertos => !abiertos);
  }

  seleccionarAccion(socio: SocioResponseDto, accion: string): void {
    if (accion === 'FICHA') {
      this.socioService.buscarFichaSocio(socio.id).subscribe(ficha => {
        this.socioSeleccionado.set(ficha);
        this.fichaAbierta.set(true);
        this.cargarCuotasSocio(ficha.id, 0);
      });
    }

    if (accion === 'EDITAR') {
      this.socioService.buscarFichaSocio(socio.id).subscribe(ficha => {
        this.socioSeleccionado.set(ficha);
        this.datosEdicion = {
          email: ficha.email,
          telefono: ficha.telefono,
          matricula: ficha.matricula,
          planId: ficha.planId,
        };
        this.edicionAbierta.set(true);
      });
    }
  }

  cargarCuotasSocio(id: string, pagina: number): void {
    this.cargandoCuotas.set(true);
    this.socioService.listarCuotasSocio(id, pagina).subscribe({
      next: resp => {
        this.cuotasSocio.set(resp.content);
        this.paginaCuotas.set(resp.number);
        this.totalPaginasCuotas.set(resp.totalPages);
        this.cargandoCuotas.set(false);
      },
      error: () => {
        this.cuotasSocio.set([]);
        this.totalPaginasCuotas.set(0);
        this.cargandoCuotas.set(false);
      },
    });
  }

  cambiarPaginaCuotas(desplazamiento: number): void {
    const socio = this.socioSeleccionado();
    const nuevaPagina = this.paginaCuotas() + desplazamiento;
    if (!socio || nuevaPagina < 0 || nuevaPagina >= this.totalPaginasCuotas()) {
      return;
    }
    this.cargarCuotasSocio(socio.id, nuevaPagina);
  }

  cerrarPaneles(): void {
    this.fichaAbierta.set(false);
    this.edicionAbierta.set(false);
    this.socioSeleccionado.set(null);
    this.cuotasSocio.set([]);
  }

  guardarEdicion(): void {
    const socio = this.socioSeleccionado();
    if (!socio || !window.confirm(`¿Quieres guardar los cambios de ${socio.nombre} ${socio.apellidos}?`)) {
      return;
    }

    this.socioService.editarSocio(socio.id, this.datosEdicion).subscribe(socioActualizado => {
      this.listaSocios.update(socios =>
        socios.map(socioActual =>
          socioActual.id === socioActualizado.id ? socioActualizado : socioActual,
        ),
      );
      this.cerrarPaneles();
    });
  }

  cambiarEstado(socio: SocioResponseDto, estadoSeleccionado: string): void {
    if (estadoSeleccionado === socio.estado) {
      return;
    }

    if (!window.confirm(`¿Quieres cambiar el estado de ${socio.nombre} a ${estadoSeleccionado}?`)) {
      return;
    }

    this.socioService.cambiarEstado(socio.id).subscribe(socioActualizado => {
      this.listaSocios.update(socios =>
        socios.map(socioActual =>
          socioActual.id === socioActualizado.id ? socioActualizado : socioActual,
        ),
      );
    });
  }

  filtrarSocios(
    nombre: string,
    dni: string,
    estado: string,
    fechaInicio: string,
    fechaFin: string,
    planId: string,
  ): void {
    const filtro: SocioFiltradoDto = {
      nombre: nombre.trim() || undefined,
      dni: dni.trim() || undefined,
      estado: estado || undefined,
      fechaInicio: fechaInicio || undefined,
      fechaFin: fechaFin || undefined,
      planId: planId || undefined,
    };

    this.socioService.filtrar(filtro).subscribe(resp => {
      this.listaSocios.set(resp.content);
    });
  }
}
