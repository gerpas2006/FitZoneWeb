import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { UsuarioService } from '../../service/usuario.service';

/**
 * Cabecera común de las zonas privadas (administración, recepción y socio).
 * Muestra el usuario conectado, la zona según su rol y el botón de cerrar sesión.
 */
@Component({
  selector: 'app-admin-header',
  styleUrl: './admin-header.css',
  templateUrl: './admin-header.html',
})
export class AdminHeader {
  private readonly usuarioService = inject(UsuarioService);
  private readonly router = inject(Router);

  /** Nombre del usuario que ha iniciado sesión. */
  protected readonly username = this.usuarioService.getUsername() ?? '';

  /** Nombre de la zona que se muestra en la cabecera, según el rol del usuario. */
  protected readonly seccion = this.calcularSeccion();

  /** Borra la sesión guardada y vuelve a la pantalla de login. */
  protected cerrarSesion(): void {
    this.usuarioService.logout();
    void this.router.navigate(['/login']);
  }

  /**
   * Traduce el rol guardado en la sesión al nombre de la zona.
   * Los roles pueden venir como "ROLE_ADMIN" o "ADMIN", así que se quita el prefijo.
   */
  private calcularSeccion(): string {
    const roles = this.usuarioService.getRoles().map(rol => rol.replace(/^ROLE_/, '').toUpperCase());
    if (roles.includes('ADMIN')) return 'Administración';
    if (roles.includes('RECEPCION')) return 'Recepción';
    if (roles.includes('SOCIO')) return 'Zona de socio';
    return '';
  }
}
