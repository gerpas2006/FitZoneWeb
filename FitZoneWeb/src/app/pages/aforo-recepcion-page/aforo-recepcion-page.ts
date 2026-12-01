import { DecimalPipe, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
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

  readonly aforoMaximo = 150;
  readonly sociosDentro = signal<SocioDentroGymDto[]>([]);
  readonly cargando = signal(false);
  readonly error = signal('');

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.cargarSociosDentro();
      interval(30_000)
        .pipe(takeUntilDestroyed())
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
