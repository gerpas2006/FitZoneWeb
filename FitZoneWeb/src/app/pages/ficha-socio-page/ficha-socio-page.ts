import { HttpErrorResponse } from '@angular/common/http';
import { afterNextRender, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuSocio } from '../../layouts/menu-socio/menu-socio';
import { SocioPerfilResponseDto } from '../../dto/socioPerfilResponse.dto';
import { MiPerfilEditarDto } from '../../dto/miPerfilEditar.dto';
import { SocioService } from '../../service/socio.service';
import { EstadoCarga } from '../../components/estado-carga/estado-carga';
import {
  esObligatorioRelleno,
  validarEmail,
  validarMatricula,
  validarTelefono,
} from '../../utils/validaciones';

/**
 * Ficha del socio que ha iniciado sesión.
 *
 * Muestra sus datos y su plan, y le permite editar nombre, apellidos, email,
 * teléfono y matrícula (el DNI y el plan solo los cambia recepción o el administrador).
 */
@Component({
  imports: [MenuSocio, AdminHeader, EstadoCarga, FormsModule],
  selector: 'app-ficha-socio-page',
  styleUrl: './ficha-socio-page.css',
  templateUrl: './ficha-socio-page.html',
})
export class FichaSocioPage {
  private readonly socioService = inject(SocioService);
  readonly perfil = signal<SocioPerfilResponseDto | null>(null);
  readonly cargando = signal(true);
  readonly error = signal('');

  /** true mientras se muestra el formulario de edición. */
  readonly editando = signal(false);
  readonly guardando = signal(false);
  readonly errorGuardado = signal('');
  readonly mensajeExito = signal('');

  /** Copia editable de los datos, enlazada con [(ngModel)]. */
  protected formulario: MiPerfilEditarDto = { nombre: '', apellidos: '', email: '', telefono: '', matricula: '' };
  protected enviado = false;

  /** Los planes básicos no incluyen parking, así que no admiten matrícula. */
  readonly esPlanBasico = computed(() => this.perfil()?.plan.tipoPlan === 'BASICO');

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

  /** Abre el formulario con una copia de los datos actuales. */
  empezarEdicion(): void {
    const perfil = this.perfil();
    if (!perfil) return;
    this.formulario = {
      nombre: perfil.nombre,
      apellidos: perfil.apellidos,
      email: perfil.email,
      telefono: perfil.telefono ?? '',
      matricula: perfil.matricula ?? '',
    };
    this.enviado = false;
    this.errorGuardado.set('');
    this.mensajeExito.set('');
    this.editando.set(true);
  }

  cancelarEdicion(): void {
    this.editando.set(false);
    this.errorGuardado.set('');
  }

  /** Valida los campos; devuelve un mensaje por cada campo incorrecto. */
  protected errores(): Partial<Record<keyof MiPerfilEditarDto, string>> {
    const errores: Partial<Record<keyof MiPerfilEditarDto, string>> = {};
    if (!esObligatorioRelleno(this.formulario.nombre)) errores.nombre = 'El nombre es obligatorio.';
    if (!esObligatorioRelleno(this.formulario.apellidos)) errores.apellidos = 'Los apellidos son obligatorios.';
    if (!validarEmail(this.formulario.email)) errores.email = 'Introduce un correo válido.';
    if (!validarTelefono(this.formulario.telefono)) {
      errores.telefono = 'Debe tener 9 cifras y empezar por 6, 7, 8 o 9.';
    }
    if (!this.esPlanBasico() && esObligatorioRelleno(this.formulario.matricula) && !validarMatricula(this.formulario.matricula)) {
      errores.matricula = 'Formato 1234BCD.';
    }
    return errores;
  }

  /** Error de un campo, solo cuando ya se ha intentado guardar. */
  protected errorDe(campo: keyof MiPerfilEditarDto): string | undefined {
    return this.enviado ? this.errores()[campo] : undefined;
  }

  guardar(): void {
    this.enviado = true;
    if (Object.keys(this.errores()).length > 0) return;

    const cambios: MiPerfilEditarDto = {
      nombre: this.formulario.nombre.trim(),
      apellidos: this.formulario.apellidos.trim(),
      email: this.formulario.email.trim(),
      telefono: this.formulario.telefono.replace(/\s/g, '').replace(/^\+34/, ''),
      matricula: this.esPlanBasico() ? '' : this.formulario.matricula.replace(/[\s-]/g, '').toUpperCase(),
    };

    this.guardando.set(true);
    this.errorGuardado.set('');

    this.socioService.editarMiPerfil(cambios).subscribe({
      next: (perfil) => {
        this.perfil.set(perfil);
        this.guardando.set(false);
        this.editando.set(false);
        this.mensajeExito.set('Tus datos se han guardado correctamente.');
      },
      error: (error: HttpErrorResponse) => {
        const cuerpo = error.error as { message?: string; detail?: string } | null;
        this.errorGuardado.set(cuerpo?.detail ?? cuerpo?.message ?? 'No se han podido guardar los cambios.');
        this.guardando.set(false);
      },
    });
  }
}
