import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UsuarioLoginDto } from '../../dto/usuarioLogin.dto';
import { LoginInterface } from '../../interface/login.interface';
import { UsuarioService } from '../../service/usuario.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-login-pages',
  styleUrl: './login-pages.css',
  templateUrl: './login-pages.html',
})
export class LoginPages {
  private readonly usuarioService = inject(UsuarioService);
  private readonly router = inject(Router);

  protected credentials: UsuarioLoginDto = {
    username: '',
    password: '',
  };
  // La app no usa zone.js: el estado que cambia dentro de subscribe() tiene que ser
  // un signal para que la vista se actualice sola al llegar la respuesta.
  protected readonly loading = signal(false);
  protected readonly errorMessage = signal('');
  /** Mensaje informativo en la pantalla de login (p. ej. tras recuperar la contraseña). */
  protected readonly infoMessage = signal('');
  protected readonly showPassword = signal(false);

  // Recuperar contraseña
  protected readonly modoRecuperar = signal(false);
  protected emailRecuperar = '';
  protected readonly recuperando = signal(false);
  protected readonly recuperarError = signal('');

  protected abrirRecuperar(): void {
    this.modoRecuperar.set(true);
    this.emailRecuperar = '';
    this.recuperarError.set('');
    this.errorMessage.set('');
    this.infoMessage.set('');
  }

  protected volverAlLogin(): void {
    this.modoRecuperar.set(false);
    this.recuperarError.set('');
  }

  protected onRecuperar(): void {
    const email = this.emailRecuperar.trim();
    if (!email) {
      this.recuperarError.set('Introduce tu correo electrónico.');
      return;
    }

    this.recuperando.set(true);
    this.recuperarError.set('');

    this.usuarioService.recuperarPassword(email).subscribe({
      next: (response) => {
        this.recuperando.set(false);
        // Correo enviado: se vuelve directamente al login mostrando el aviso
        this.volverAlLogin();
        this.infoMessage.set(response?.message
          ?? 'Te hemos enviado un correo con tu nueva contraseña.');
      },
      error: (error: { status?: number; error?: { message?: string } }) => {
        this.recuperando.set(false);
        if (error.status === 404) {
          this.recuperarError.set('No existe ningún socio registrado con ese correo.');
        } else if (error.status === 400) {
          this.recuperarError.set('El correo no tiene un formato válido.');
        } else if (error.status === 503) {
          this.recuperarError.set(error.error?.message
            ?? 'No se ha podido enviar el correo. Inténtalo más tarde.');
        } else {
          this.recuperarError.set('No se ha podido conectar con el servidor.');
        }
      },
    });
  }

  protected onSubmit(): void {
    if (!this.credentials.username.trim() || !this.credentials.password) {
      this.errorMessage.set('Introduce tu usuario y contraseña.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');
    this.infoMessage.set('');

    this.usuarioService.login({
      username: this.credentials.username.trim(),
      password: this.credentials.password,
    }).subscribe({
      next: (response: LoginInterface) => {
        this.loading.set(false);
        const roles = Array.isArray(response.roles) ? response.roles : [response.roles];
        const normalizedRoles = roles.map((role) => role.replace(/^ROLE_/, '').toUpperCase());

        if (normalizedRoles.includes('RECEPCION')) {
          void this.router.navigate(['/tornoRecepcion']);
          return;
        }

        if (normalizedRoles.includes('ADMIN') || normalizedRoles.includes('ADMINISTRADOR')) {
          void this.router.navigate(['/sociosAdmin']);
          return;
        }

        if (normalizedRoles.includes('SOCIO')) {
          void this.router.navigate(['/fichaSocio']);
          return;
        }

        this.errorMessage.set('El usuario no tiene un rol válido.');
      },
      error: (error: { status?: number }) => {
        this.loading.set(false);
        this.errorMessage.set(error.status === 401
          ? 'El usuario o la contraseña no son válidos.'
          : 'No se ha podido conectar con el servidor.');
      },
    });
  }
}
