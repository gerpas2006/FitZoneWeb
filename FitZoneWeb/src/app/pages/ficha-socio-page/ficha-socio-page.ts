import { HttpErrorResponse } from '@angular/common/http';
import { afterNextRender, Component, inject, signal } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuSocio } from '../../layouts/menu-socio/menu-socio';
import { SocioPerfilResponseDto } from '../../dto/socioPerfilResponse.dto';
import { SocioService } from '../../service/socio.service';

@Component({
  imports: [MenuSocio, AdminHeader],
  selector: 'app-ficha-socio-page',
  styleUrl: './ficha-socio-page.css',
  templateUrl: './ficha-socio-page.html',
})
export class FichaSocioPage {
  private readonly socioService = inject(SocioService);
  readonly perfil = signal<SocioPerfilResponseDto | null>(null);
  readonly cargando = signal(true);
  readonly error = signal('');

  constructor() {
    afterNextRender(() => this.cargarPerfil());
  }

  cargarPerfil(): void {
    this.cargando.set(true);
    this.error.set('');

    this.socioService.getMiPerfil().subscribe({
      next: (perfil) => {
        this.perfil.set(perfil);
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        const message = error.status === 401 || error.status === 403
          ? 'Tu sesión no es válida o no tiene permiso para ver esta ficha. Inicia sesión de nuevo.'
          : error.status === 404
            ? 'La ruta /api/v1/socio/mi-perfil no existe en el servidor.'
            : error.status === 0
              ? 'No se pudo conectar con el servidor. Comprueba que la API esté activa y permita la conexión.'
              : `El servidor respondió con el error ${error.status}.`;
        this.error.set(message);
        this.cargando.set(false);
      },
    });
  }
}
