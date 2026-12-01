import { DatePipe, DecimalPipe, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';
import { AccesoService } from '../../service/acceso.service';
import { Router } from '@angular/router';

import { AccesoResponseDto } from '../../dto/accesoResponse.dto';
import { RegistroPage } from '../registro-page/registro-page';

@Component({
  imports: [MenuRecepcion, AdminHeader, DecimalPipe, DatePipe, RegistroPage],
  selector: 'app-torno-recepcion-page',
  styleUrl: './torno-recepcion-page.css',
  templateUrl: './torno-recepcion-page.html',
})
export class TornoRecepcionPage implements OnInit {
  private readonly accesoService = inject(AccesoService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  personasDentro = signal(0);
  aforoMaximo = signal(0);
  error = signal('');
  mensaje = signal('');
  procesando = signal(false);
  actividades = signal<AccesoResponseDto[]>([]);
  cargandoActividades = signal(false);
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

  private cargarAccesosRecientes(): void {
    this.cargandoActividades.set(true);
    this.accesoService.getAccesosRecientes().subscribe({
      next: (accesos) => {
        this.actividades.set(accesos);
        this.cargandoActividades.set(false);
      },
      error: () => this.cargandoActividades.set(false),
    });
  }

  tipoAcceso(acceso: AccesoResponseDto): string {
    return acceso.fechaHoraSalida ? 'Salida' : 'Entrada';
  }
}
