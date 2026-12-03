import { DecimalPipe, isPlatformBrowser } from '@angular/common';
import { Component, DestroyRef, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';
import { SocioDentroGymDto } from '../../dto/socioDentroGym.dto';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';
import { AccesoService } from '../../service/acceso.service';

@Component({
  imports: [MenuRecepcion, AdminHeader, DecimalPipe],
  selector: 'app-aforo-recepcion-page',
  styleUrl: './aforo-recepcion-page.css',
  templateUrl: './aforo-recepcion-page.html',
})
export class AforoRecepcionPage implements OnInit {
  private readonly accesoService = inject(AccesoService);
  private readonly platformId = inject(PLATFORM_ID);
  /**
   * Referencia al ciclo de vida del componente. takeUntilDestroyed() sin argumentos solo
   * funciona en el constructor; en ngOnInit hay que pasarle el DestroyRef o lanza el error NG0203.
   */
  private readonly destroyRef = inject(DestroyRef);

  readonly aforoMaximo = 150;
  readonly sociosDentro = signal<SocioDentroGymDto[]>([]);
  readonly cargando = signal(false);
  readonly error = signal('');

  ngOnInit(): void {
    // Solo en el navegador: en el servidor (SSR) no tiene sentido pedir datos ni lanzar temporizadores
    if (isPlatformBrowser(this.platformId)) {
      // Carga inicial nada más entrar en la página
      this.cargarSociosDentro();
      // Pantalla destacada: se actualiza sola cada 30 segundos.
      // takeUntilDestroyed para el intervalo al salir de la página.
      interval(30_000)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => this.cargarSociosDentro());
    }
  }

  cargarSociosDentro(): void {
    this.cargando.set(true);
    this.error.set('');

    this.accesoService.getSociosDentro().subscribe({
      next: (socios) => {
        this.sociosDentro.set(socios);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se ha podido cargar el aforo actual.');
        this.cargando.set(false);
      },
    });
  }

  porcentajeAforo(): number {
    return Math.min((this.sociosDentro().length / this.aforoMaximo) * 100, 100);
  }
}
