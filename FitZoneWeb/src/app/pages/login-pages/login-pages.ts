import { Component, inject } from '@angular/core';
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
  protected loading = false;
  protected errorMessage = '';
  protected showPassword = false;

  // Recuperar contraseña
  protected modoRecuperar = false;
  protected emailRecuperar = '';
  protected recuperando = false;
  protected recuperarError = '';
  protected recuperarExito = '';

  protected abrirRecuperar(): void {
    this.modoRecuperar = true;
    this.emailRecuperar = '';
    this.recuperarError = '';
    this.recuperarExito = '';
    this.errorMessage = '';
  }

  protected volverAlLogin(): void {
    this.modoRecuperar = false;
    this.recuperarError = '';
    this.recuperarExito = '';
  }

  protected onRecuperar(): void {
    const email = this.emailRecuperar.trim();
    if (!email) {
      this.recuperarError = 'Introduce tu correo electrónico.';
      return;
    }

    this.recuperando = true;
    this.recuperarError = '';
    this.recuperarExito = '';

    this.usuarioService.recuperarPassword(email).subscribe({
      next: (response) => {
        this.recuperando = false;
        this.recuperarExito = response.message
          ?? 'Te hemos enviado un correo con tu nueva contraseña.';
      },
      error: (error: { status?: number; error?: { message?: string } }) => {
        this.recuperando = false;
        if (error.status === 404) {
          this.recuperarError = 'No existe ningún socio registrado con ese correo.';
        } else if (error.status === 400) {
          this.recuperarError = 'El correo no tiene un formato válido.';
        } else if (error.status === 503) {
          this.recuperarError = error.error?.message
            ?? 'No se ha podido enviar el correo. Inténtalo más tarde.';
        } else {
          this.recuperarError = 'No se ha podido conectar con el servidor.';
        }
      },
    });
  }

  protected onSubmit(): void {
    if (!this.credentials.username.trim() || !this.credentials.password) {
      this.errorMessage = 'Introduce tu usuario y contraseña.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.usuarioService.login({
      username: this.credentials.username.trim(),
      password: this.credentials.password,
    }).subscribe({
      next: (response: LoginInterface) => {
        this.loading = false;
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

        this.errorMessage = 'El usuario no tiene un rol válido.';
      },
      error: (error: { status?: number }) => {
        this.loading = false;
        this.errorMessage = error.status === 401
          ? 'El usuario o la contraseña no son válidos.'
          : 'No se ha podido conectar con el servidor.';
      },
    });
  }
}
