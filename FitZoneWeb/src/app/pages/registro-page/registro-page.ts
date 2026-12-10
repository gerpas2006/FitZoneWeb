import { Component, HostListener, OnInit, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { PlanResponseDto } from '../../dto/planResponse.dto';
import { PlanService } from '../../service/plan.service';
import { UsuarioService } from '../../service/usuario.service';
import { Usuario } from '../../models/usuario';
import { type CampoSocio, type DatosSocio, Socio } from '../../models/socio';
import { LONGITUD_MINIMA_PASSWORD } from '../../utils/validaciones';

/**
 * Formulario (en ventana modal) para registrar un socio o un usuario de recepción.
 *
 * Es un componente reutilizable: lo usan la página de socios de administración y la de recepción.
 * - Entrada `esRegistroSocio`: indica qué tipo de registro se hace (cambia los campos que se muestran).
 * - Salida `cerrar`: avisa al padre de que hay que cerrar la ventana.
 * - Salida `registrado`: avisa al padre de que el alta ha ido bien para que recargue su listado.
 *
 * Usa la jerarquía de clases Usuario ← Socio: el componente crea el objeto adecuado
 * y a partir de ahí lo trata como un Usuario. La validación, el JSON y el endpoint
 * los decide cada clase (polimorfismo).
 */
@Component({
	imports: [FormsModule],
	selector: 'app-registro-page',
	styleUrl: './registro-page.css',
	templateUrl: './registro-page.html',
})
export class RegistroPage implements OnInit {
	private readonly usuarioService = inject(UsuarioService);
	private readonly planService = inject(PlanService);

	/** true: alta de socio (con DNI, plan…); false: alta de usuario de recepción. */
	readonly esRegistroSocio = input(false);
	/** Se emite cuando el usuario cierra el formulario (botón, Escape o clic fuera). */
	readonly cerrar = output<void>();
	/** Se emite cuando la API confirma el registro. */
	readonly registrado = output<void>();

	protected readonly longitudMinimaPassword = LONGITUD_MINIMA_PASSWORD;

	/** Datos del formulario, enlazados con [(ngModel)]. Incluye los campos de usuario y de socio. */
	protected readonly datos: DatosSocio = this.datosVacios();
	// Signals: la app no usa zone.js y la vista solo se repinta sola si cambia un signal
	protected readonly planes = signal<PlanResponseDto[]>([]);
	protected readonly cargando = signal(false);
	/** Mensaje de error general (normalmente el que devuelve el servidor). */
	protected readonly error = signal('');
	protected readonly exito = signal('');
	/** Pasa a true al pulsar "Registrar": a partir de ahí se marcan los campos incorrectos. */
	protected readonly enviado = signal(false);

	ngOnInit(): void {
		// Los planes solo hacen falta para dar de alta a un socio
		if (this.esRegistroSocio()) {
			this.planService.listarPlanes().subscribe({
				next: (planes) => this.planes.set(planes),
				error: () => this.error.set('No se pudieron cargar los planes.'),
			});
		}
	}

	/**
	 * Crea el objeto de dominio a partir de lo escrito en el formulario.
	 * El tipo de la variable es Usuario aunque el objeto sea un Socio:
	 * así el resto del componente funciona igual para los dos casos.
	 */
	private crearUsuario(): Usuario {
		return this.esRegistroSocio() ? new Socio(this.datos) : new Usuario(this.datos);
	}

	/**
	 * Devuelve el error de un campo, solo después de intentar enviar el formulario
	 * (así no se muestran errores mientras el usuario todavía está escribiendo).
	 * La validación la hace el propio objeto con validar() (Usuario o Socio).
	 */
	protected errorDe(campo: CampoSocio): string | undefined {
		return this.enviado() ? this.crearUsuario().validar()[campo] : undefined;
	}

	protected cerrarFormulario(): void {
		this.cerrar.emit();
	}

	/** Cierra el formulario al pulsar la tecla Escape. */
	@HostListener('document:keydown.escape')
	onEscape(): void {
		this.cerrarFormulario();
	}

	/** Cierra el formulario al hacer clic en el fondo oscuro (fuera del panel). */
	onBackdropClick(event: MouseEvent): void {
		if (event.target === event.currentTarget) {
			this.cerrarFormulario();
		}
	}

	/** Crea el Usuario o Socio, lo valida y, si es correcto, lo envía a la API. */
	protected onSubmit(): void {
		this.enviado.set(true);
		this.error.set('');
		this.exito.set('');

		const nuevoUsuario = this.crearUsuario();

		// Si hay algún campo incorrecto no se hace la petición
		if (!nuevoUsuario.esValido()) {
			this.error.set('Revisa los campos marcados en rojo.');
			return;
		}

		this.cargando.set(true);

		// El servicio no necesita saber si es un Usuario o un Socio (polimorfismo)
		this.usuarioService.registrar(nuevoUsuario).subscribe({
			next: () => {
				this.cargando.set(false);
				this.enviado.set(false);
				this.exito.set(nuevoUsuario.mensajeRegistro());
				this.registrado.emit();
				this.vaciarFormulario();
			},
			error: (response: HttpErrorResponse) => {
				this.cargando.set(false);
				this.error.set(this.getErrorMessage(response));
			},
		});
	}

	private datosVacios(): DatosSocio {
		return {
			nombre: '',
			apellidos: '',
			username: '',
			password: '',
			verifyPassword: '',
			dni: '',
			email: '',
			telefono: '',
			matricula: '',
			planId: '',
		};
	}

	/** Deja todos los campos del formulario vacíos. */
	private vaciarFormulario(): void {
		Object.assign(this.datos, this.datosVacios());
	}

	/**
	 * Obtiene el mensaje de error que devuelve el servidor o, si no viene, uno genérico.
	 * @param response Error HTTP recibido.
	 */
	private getErrorMessage(response: HttpErrorResponse): string {
		const body = response.error as { detail?: string; message?: string; title?: string } | null;
		if (response.status === 409) {
			return body?.detail ?? body?.message ?? 'Ya existe un usuario o dato de socio registrado.';
		}
		if (response.status === 400) {
			return body?.detail ?? body?.message ?? 'Revisa los datos introducidos.';
		}
		return body?.detail ?? body?.message ?? body?.title ?? 'No se pudo completar el registro.';
	}
}
