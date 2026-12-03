import { Component, OnInit, computed, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PlanResponseDto } from '../../dto/planResponse.dto';
import { SocioEditarDto } from '../../dto/socioEditar.dto';
import { SocioResponseDto } from '../../dto/socioResponse.dto';
import { esObligatorioRelleno, validarEmail, validarMatricula, validarTelefono } from '../../utils/validaciones';

/**
 * Formulario reutilizable para editar los datos de un socio.
 *
 * No hace peticiones HTTP: recibe los datos por `input()` y devuelve el resultado por `output()`.
 * El componente padre es el que llama al servicio y le pasa si está guardando o si hubo un error.
 */
@Component({
	imports: [FormsModule],
	selector: 'app-socio-editar-form',
	styleUrl: './socio-editar-form.css',
	templateUrl: './socio-editar-form.html',
})
export class SocioEditarForm implements OnInit {
	/** Socio que se va a editar (obligatorio). */
	readonly socio = input.required<SocioResponseDto>();
	/** Planes disponibles para el desplegable. */
	readonly planes = input<PlanResponseDto[]>([]);
	/** true mientras el padre está esperando la respuesta de la API. */
	readonly guardando = input(false);
	/** Mensaje de error que devuelve el servidor (lo pasa el padre). */
	readonly errorServidor = input('');

	/** Se emite con los datos ya validados cuando el usuario pulsa "Guardar". */
	readonly guardar = output<SocioEditarDto>();
	/** Se emite cuando el usuario cancela o cierra el formulario. */
	readonly cancelar = output<void>();

	/** Copia editable de los datos del socio, enlazada con [(ngModel)]. */
	protected datos: SocioEditarDto = { email: '', telefono: '', matricula: '', planId: '' };
	protected enviado = false;

	/** En los planes básicos no se permite registrar matrícula (no tienen parking). */
	protected readonly esPlanBasico = computed(() =>
		this.socio().planNombre.toLowerCase().includes('básico'),
	);

	ngOnInit(): void {
		// Se copian los datos para no modificar el socio original hasta que se guarde
		const socio = this.socio();
		this.datos = {
			email: socio.email,
			telefono: socio.telefono ?? '',
			matricula: socio.matricula ?? '',
			planId: socio.planId,
		};
	}

	/**
	 * Valida los campos del formulario con las funciones de utils/validaciones.ts.
	 * @returns Un mensaje por cada campo incorrecto.
	 */
	protected errores(): Partial<Record<keyof SocioEditarDto, string>> {
		const errores: Partial<Record<keyof SocioEditarDto, string>> = {};
		if (!validarEmail(this.datos.email)) errores.email = 'Introduce un correo válido.';
		if (!validarTelefono(this.datos.telefono)) {
			errores.telefono = 'Debe tener 9 cifras y empezar por 6, 7, 8 o 9.';
		}
		if (!this.esPlanBasico() && esObligatorioRelleno(this.datos.matricula) && !validarMatricula(this.datos.matricula)) {
			errores.matricula = 'Formato 1234BCD.';
		}
		if (!this.datos.planId) errores.planId = 'Selecciona un plan.';
		return errores;
	}

	/** Error de un campo, solo cuando ya se ha intentado guardar. */
	protected errorDe(campo: keyof SocioEditarDto): string | undefined {
		return this.enviado ? this.errores()[campo] : undefined;
	}

	/** Si los datos son válidos, los envía al componente padre. */
	protected onSubmit(): void {
		this.enviado = true;
		if (Object.keys(this.errores()).length > 0) return;

		this.guardar.emit({
			email: this.datos.email.trim(),
			telefono: this.datos.telefono.replace(/\s/g, ''),
			matricula: this.esPlanBasico() ? '' : this.datos.matricula.replace(/[\s-]/g, '').toUpperCase(),
			planId: this.datos.planId,
		});
	}
}
