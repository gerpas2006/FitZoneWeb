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
