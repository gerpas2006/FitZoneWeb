import { DecimalPipe, isPlatformBrowser } from '@angular/common';
import { Component, DestroyRef, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';
import { SocioDentroGymDto } from '../../dto/socioDentroGym.dto';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { UsuarioService } from '../../service/usuario.service';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';
import { AccesoService } from '../../service/acceso.service';
import { Paginador } from '../../components/paginador/paginador';

@Component({
  imports: [MenuAdmin, MenuRecepcion, AdminHeader, DecimalPipe, Paginador],
  selector: 'app-aforo-recepcion-page',
  styleUrl: './aforo-recepcion-page.css',
  templateUrl: './aforo-recepcion-page.html',
})
export class AforoRecepcionPage implements OnInit {
  /** El menú lateral cambia según el rol (la página la usan ADMIN y RECEPCION). */
  protected readonly esAdmin = inject(UsuarioService).tieneRol('ADMIN');

  private readonly accesoService = inject(AccesoService);
  private readonly platformId = inject(PLATFORM_ID);
  /**
   * Referencia al ciclo de vida del componente. takeUntilDestroyed() sin argumentos solo
   * funciona en el constructor; en ngOnInit hay que pasarle el DestroyRef o lanza el error NG0203.
   */
  private readonly destroyRef = inject(DestroyRef);

  /** Personas dentro y aforo máximo, tal y como los calcula la API (RN-07). */
  readonly personasDentro = signal(0);
  readonly aforoMaximo = signal(150);
  readonly sociosDentro = signal<SocioDentroGymDto[]>([]);
  // Paginación de la lista de socios dentro (la hace el servidor)
  readonly pagina = signal(0);
  readonly totalPaginas = signal(0);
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
        // Al refrescar se mantiene la página que se está viendo
        .subscribe(() => this.cargarSociosDentro(this.pagina()));
    }
  }

  /**
   * Carga el aforo y una página de los socios que están dentro.
   * @param pagina Número de página (empieza en 0).
   */
  cargarSociosDentro(pagina = 0): void {
    this.cargando.set(true);
    this.error.set('');

    this.accesoService.contarAforo().subscribe({
      next: (aforo) => {
        this.personasDentro.set(aforo.personasDentro);
        this.aforoMaximo.set(aforo.aforoMaximo);
      },
    });

    this.accesoService.getSociosDentro(pagina).subscribe({
      next: (resp) => {
        this.sociosDentro.set(resp.content);
        this.pagina.set(resp.number);
        this.totalPaginas.set(resp.totalPages);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se ha podido cargar el aforo actual.');
        this.cargando.set(false);
      },
    });
  }

  porcentajeAforo(): number {
    return Math.min((this.personasDentro() / this.aforoMaximo()) * 100, 100);
  }
}
