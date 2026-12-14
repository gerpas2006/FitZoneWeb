import { DatePipe, DecimalPipe, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { UsuarioService } from '../../service/usuario.service';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';
import { AccesoService } from '../../service/acceso.service';
import { Router } from '@angular/router';

import { AccesoResponseDto, AccesoIntegracionResponseDto } from '../../dto/accesoResponse.dto';
import { EstadoIntegracion, ResultadoIntegracionDto } from '../../dto/resultadoIntegracion.dto';
import { RegistroPage } from '../registro-page/registro-page';
import { Paginador } from '../../components/paginador/paginador';

@Component({
  imports: [MenuAdmin, MenuRecepcion, AdminHeader, DecimalPipe, DatePipe, RegistroPage, Paginador],
  selector: 'app-torno-recepcion-page',
  styleUrl: './torno-recepcion-page.css',
  templateUrl: './torno-recepcion-page.html',
})
export class TornoRecepcionPage implements OnInit {
  /** El menú lateral cambia según el rol (la página la usan ADMIN y RECEPCION). */
  protected readonly esAdmin = inject(UsuarioService).tieneRol('ADMIN');

  private readonly accesoService = inject(AccesoService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  personasDentro = signal(0);
  aforoMaximo = signal(0);
  error = signal('');
  mensaje = signal('');
  procesando = signal(false);
  /** Resultado de la bonificación de parking (ParkControl) tras la última entrada. */
  integracion = signal<ResultadoIntegracionDto | null>(null);
  actividades = signal<AccesoResponseDto[]>([]);
  cargandoActividades = signal(false);
  // Paginación de los accesos recientes (la hace el servidor)
  paginaActividades = signal(0);
  totalPaginasActividades = signal(0);
  registroAbierto = signal(false);

  crearSocio(): void {
    this.registroAbierto.set(true);
  }

  cerrarRegistro(): void {
    this.registroAbierto.set(false);
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.cargarAforo();
      this.cargarAccesosRecientes();
    }
  }

  porcentajeOcupacion(): number {
    const maximo = this.aforoMaximo();
    return maximo > 0 ? Math.min((this.personasDentro() / maximo) * 100, 100) : 0;
  }

  registrarEntrada(dni: string): void {
    this.registrarMovimiento(dni, 'Entrada');
  }

  registrarSalida(dni: string): void {
    this.registrarMovimiento(dni, 'Salida');
  }

  private registrarMovimiento(dni: string, tipo: 'Entrada' | 'Salida'): void {
    const dniNormalizado = dni.trim().toUpperCase();
    if (!dniNormalizado) {
      this.error.set('Introduce el DNI del socio.');
      this.mensaje.set('');
      return;
    }

    this.procesando.set(true);
    this.error.set('');
    this.mensaje.set('');
    this.integracion.set(null);

    const peticion = tipo === 'Entrada'
      ? this.accesoService.tornoEntrada(dniNormalizado)
      : this.accesoService.tornoSalida(dniNormalizado);

    peticion.subscribe({
      next: (acceso) => {
        this.actividades.update((actividades) => [acceso, ...actividades].slice(0, 10));
        this.mensaje.set(
          acceso.resultado
            ? `${tipo} registrada correctamente.`
            : acceso.motivoRechazo ?? `No se pudo registrar la ${tipo.toLowerCase()}.`,
        );
        this.error.set(acceso.resultado ? '' : this.mensaje());
        // Solo la entrada trae el bloque de integración con ParkControl.
        if (tipo === 'Entrada' && 'integracion' in acceso) {
          this.integracion.set((acceso as AccesoIntegracionResponseDto).integracion);
        }
        this.procesando.set(false);
        this.cargarAforo();
      },
      error: () => {
        this.error.set(`No se pudo registrar la ${tipo.toLowerCase()}.`);
        this.mensaje.set('');
        this.procesando.set(false);
      },
    });
  }

  /** Texto corto del estado de la bonificación de parking, para mostrar al usuario. */
  etiquetaIntegracion(estado: EstadoIntegracion): string {
    switch (estado) {
      case 'OK':
        return 'Parking bonificado';
      case 'NO_APLICA':
        return 'Sin bonificación';
      case 'RECHAZADO':
        return 'Parking rechazado';
      case 'NO_DISPONIBLE':
        return 'Parking no disponible';
      default:
        return estado;
    }
  }

  private cargarAforo(): void {
    this.accesoService.contarAforo().subscribe({
      next: (aforo) => {
        this.personasDentro.set(aforo.personasDentro);
        this.aforoMaximo.set(aforo.aforoMaximo);
        this.error.set('');
      },
      error: () => this.error.set('No se pudo cargar el aforo actual.'),
    });
  }

  /**
   * Pide a la API una página de accesos recientes.
   * @param pagina Número de página (empieza en 0).
   */
  cargarAccesosRecientes(pagina = 0): void {
    this.cargandoActividades.set(true);
    this.accesoService.getAccesosRecientes(pagina).subscribe({
      next: (resp) => {
        this.actividades.set(resp.content);
        this.paginaActividades.set(resp.number);
        this.totalPaginasActividades.set(resp.totalPages);
        this.cargandoActividades.set(false);
      },
      error: () => this.cargandoActividades.set(false),
    });
  }

  tipoAcceso(acceso: AccesoResponseDto): string {
    return acceso.fechaHoraSalida ? 'Salida' : 'Entrada';
  }
}
