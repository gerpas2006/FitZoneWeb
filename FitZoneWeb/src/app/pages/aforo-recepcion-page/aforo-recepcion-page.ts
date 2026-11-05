import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';
import { SocioDentroDto } from '../../dto/socioDentro.dto';
import { RecepcionService } from '../../service/recepcion.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({
  imports: [MenuRecepcion, AdminHeader],
  selector: 'app-aforo-recepcion-page',
  styleUrl: './aforo-recepcion-page.css',
  templateUrl: './aforo-recepcion-page.html',
})
export class AforoRecepcionPage implements OnInit {
  private static readonly intervaloActualizacionMs = 10000;

  sociosDentro: SocioDentroDto[] = [];
  error: string | null = null;

  private readonly recepcionService = inject(RecepcionService);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.obtenerSociosDentro();

    interval(AforoRecepcionPage.intervaloActualizacionMs)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.obtenerSociosDentro());
  }

  obtenerSociosDentro(): void {
    this.recepcionService.getSociosDentro().subscribe({
      next: (socios) => {
        this.sociosDentro = socios;
        this.error = null;
      },
      error: (error: { status?: number; error?: { message?: string } }) => {
        this.sociosDentro = [];
        this.error = error.error?.message ?? 'No se ha podido cargar el aforo.';
      },
    });
  }
}
