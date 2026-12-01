import { Component, EventEmitter, HostListener, Input, OnInit, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { PlanResponseDto } from '../../dto/planResponse.dto';
import { PlanService } from '../../service/plan.service';
import {
	RegisterSocioRequest,
	RegisterUsuarioRequest,
	UsuarioService,
} from '../../service/usuario.service';

@Component({
	imports: [FormsModule],
	selector: 'app-registro-page',
	styleUrl: './registro-page.css',
	templateUrl: './registro-page.html',
})
export class RegistroPage implements OnInit {
	private readonly usuarioService = inject(UsuarioService);
	private readonly planService = inject(PlanService);

	@Input() esRegistroSocio = false;
	@Output() cerrar = new EventEmitter<void>();
	@Output() registrado = new EventEmitter<void>();
	protected readonly datos = {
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
	protected planes: PlanResponseDto[] = [];
	protected cargando = false;
	protected error = '';
	protected exito = '';

	ngOnInit(): void {
		if (this.esRegistroSocio) {
			this.planService.listarPlanes().subscribe({
				next: (planes) => this.planes = planes,
				error: () => this.error = 'No se pudieron cargar los planes.',
			});
		}
	}

	cerrarConEscape(): void {
		this.cerrar.emit();
	}

	@HostListener('document:keydown.escape')
	onEscape(): void {
		this.cerrarConEscape();
	}

	onBackdropClick(event: MouseEvent): void {
		if (event.target === event.currentTarget) {
			this.cerrarConEscape();
		}
	}

	protected onSubmit(): void {
		this.error = '';
		this.exito = '';
		if (this.datos.password !== this.datos.verifyPassword) {
			this.error = 'Las contraseñas no coinciden.';
			return;
		}

		this.cargando = true;
		const request: RegisterUsuarioRequest = {
			nombre: this.datos.nombre.trim(),
			apellidos: this.datos.apellidos.trim(),
			username: this.datos.username.trim(),
			password: this.datos.password,
			verifyPassword: this.datos.verifyPassword,
		};
		const registro = this.esRegistroSocio
			? this.usuarioService.registerSocio({
				...request,
				dni: this.datos.dni.trim(),
				email: this.datos.email.trim(),
				telefono: this.datos.telefono.trim(),
				matricula: this.datos.matricula.trim() || null,
				planId: this.datos.planId,
			} satisfies RegisterSocioRequest)
			: this.usuarioService.registerUsuario(request);

		registro.subscribe({
			next: () => {
				this.cargando = false;
				this.exito = this.esRegistroSocio
					? 'Socio registrado correctamente.'
					: 'Usuario de recepción creado correctamente.';
				this.registrado.emit();
				this.datos.nombre = '';
				this.datos.apellidos = '';
				this.datos.username = '';
				this.datos.password = '';
				this.datos.verifyPassword = '';
				if (this.esRegistroSocio) {
					this.datos.dni = '';
					this.datos.email = '';
					this.datos.telefono = '';
					this.datos.matricula = '';
					this.datos.planId = '';
				}
			},
			error: (response: HttpErrorResponse) => {
				this.cargando = false;
				this.error = this.getErrorMessage(response);
			},
		});
	}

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