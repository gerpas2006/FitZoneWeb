import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Monitor } from '../../interface/monitor.interface';
import { CrearActividadRequestDto } from '../../dto/crearActividadRequest.dto';
import { esObligatorioRelleno } from '../../utils/validaciones';

/** Campos del formulario, para asociar a cada uno su mensaje de error. */
type CampoActividad = keyof CrearActividadRequestDto;

/** Límites de la actividad (los mismos que valida el backend con @Min y @Max). */
const DURACION_MINIMA = 15;
const DURACION_MAXIMA = 240;
const AFORO_MAXIMO = 100;

/**
 * Formulario reutilizable para crear una actividad dirigida.
 *
 * No hace peticiones HTTP: recibe los monitores y el estado por input()
 * y entrega los datos ya validados al padre con el output() `crear`.
 */
@Component({
  imports: [FormsModule],
  selector: 'app-actividad-form',
  styleUrl: './actividad-form.css',
  templateUrl: './actividad-form.html',
})
export class ActividadForm {
  /** Monitores para el desplegable (vienen de GET /monitor/all). */
  readonly monitores = input<Monitor[]>([]);
  /** true mientras el padre espera la respuesta de la API. */
  readonly guardando = input(false);
  /** Mensaje de error devuelto por el servidor. */
  readonly errorServidor = input('');

  /** Se emite con los datos validados al pulsar "Crear actividad". */
  readonly crear = output<CrearActividadRequestDto>();

  protected readonly duracionMinima = DURACION_MINIMA;
  protected readonly duracionMaxima = DURACION_MAXIMA;
  protected readonly aforoMaximoPermitido = AFORO_MAXIMO;

  /** Datos del formulario enlazados con [(ngModel)]. Valores por defecto razonables. */
  protected datos = this.datosVacios();
  protected enviado = false;

  /** Fecha y hora mínimas del calendario (ahora mismo), en el formato de datetime-local. */
  protected readonly ahora = this.fechaHoraLocal(new Date());

  /**
   * Nombre completo del monitor para el desplegable.
   * El apellido puede venir a null desde la API.
   */
  protected nombreMonitor(monitor: Monitor): string {
    return `${monitor.nombre} ${monitor.apellido ?? ''}`.trim();
  }

  /**
   * Valida todos los campos.
   * @returns Un mensaje por cada campo incorrecto (vacío si todo está bien).
   */
  protected errores(): Partial<Record<CampoActividad, string>> {
    const d = this.datos;
    const errores: Partial<Record<CampoActividad, string>> = {};

    if (!esObligatorioRelleno(d.nombre)) errores.nombre = 'El nombre es obligatorio.';
    if (!d.fechaHora) {
      errores.fechaHora = 'Indica la fecha y la hora.';
    } else if (new Date(d.fechaHora).getTime() <= Date.now()) {
      errores.fechaHora = 'La actividad tiene que ser en el futuro.';
    }
    if (!Number.isInteger(d.duracionMinutos) || d.duracionMinutos < DURACION_MINIMA || d.duracionMinutos > DURACION_MAXIMA) {
      errores.duracionMinutos = `Entre ${DURACION_MINIMA} y ${DURACION_MAXIMA} minutos.`;
    }
    if (!esObligatorioRelleno(d.sala)) errores.sala = 'La sala es obligatoria.';
    if (!Number.isInteger(d.aforoMaximo) || d.aforoMaximo < 1 || d.aforoMaximo > AFORO_MAXIMO) {
      errores.aforoMaximo = `Entre 1 y ${AFORO_MAXIMO} personas.`;
    }
    if (!d.monitorId) errores.monitorId = 'Selecciona un monitor.';

    return errores;
  }

  /** Error de un campo, solo después de intentar enviar el formulario. */
  protected errorDe(campo: CampoActividad): string | undefined {
    return this.enviado ? this.errores()[campo] : undefined;
  }

  /** Valida y, si todo es correcto, entrega los datos al componente padre. */
  protected onSubmit(): void {
    this.enviado = true;
    if (Object.keys(this.errores()).length > 0) return;

    this.crear.emit({
      ...this.datos,
      nombre: this.datos.nombre.trim(),
      sala: this.datos.sala.trim(),
    });
  }

  /** Vacía el formulario. El padre lo llama cuando la actividad se ha creado bien. */
  reiniciar(): void {
    this.datos = this.datosVacios();
    this.enviado = false;
  }

  private datosVacios(): CrearActividadRequestDto {
    return { nombre: '', fechaHora: '', duracionMinutos: 60, sala: '', aforoMaximo: 20, monitorId: '' };
  }

  /** Convierte una fecha al formato "yyyy-MM-ddTHH:mm" en hora local (el que usa datetime-local). */
  private fechaHoraLocal(fecha: Date): string {
    const desfase = fecha.getTimezoneOffset() * 60_000;
    return new Date(fecha.getTime() - desfase).toISOString().slice(0, 16);
  }
}
