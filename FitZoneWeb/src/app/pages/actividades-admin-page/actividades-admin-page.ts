import { Component, OnInit, computed, signal, viewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { ActividadForm } from '../../components/actividad-form/actividad-form';
import { EstadoCarga } from '../../components/estado-carga/estado-carga';
import { ActividadService } from '../../service/actividad.service';
import { MonitorService } from '../../service/monitor.service';
import { Monitor } from '../../interface/monitor.interface';
import { ActividadResponseDto } from '../../dto/actividadResponse.dto';
import { CrearActividadRequestDto } from '../../dto/crearActividadRequest.dto';
import { formatearFecha } from '../../utils/formatear-fecha';

/**
 * Página de actividades del administrador.
 *
 * - Izquierda: formulario (componente ActividadForm) para crear actividades.
 * - Derecha: próximas actividades, con filtro opcional por día.
 */
import { Paginador } from '../../components/paginador/paginador';

@Component({
  imports: [MenuAdmin, AdminHeader, ActividadForm, EstadoCarga, Paginador],
  selector: 'app-actividades-admin-page',
  // Reutiliza los estilos de tarjetas y listas de la página de cuotas
  styleUrls: ['../cuotas-admin-page/cuotas-admin-page.css', './actividades-admin-page.css'],
  templateUrl: './actividades-admin-page.html',
})
export class ActividadesAdminPage implements OnInit {
  // --- Paginación (la hace el servidor) ---
  readonly pagina = signal(0);
  readonly totalPaginas = signal(0);
  readonly formatearFecha = formatearFecha;

  /** Referencia al formulario hijo, para vaciarlo cuando la actividad se crea bien. */
  private readonly formulario = viewChild(ActividadForm);

  // --- Monitores (entidad Monitor traída del backend) ---
  readonly monitores = signal<Monitor[]>([]);
  /** Map id → nombre completo, para mostrar el monitor de cada actividad sin buscar en el array cada vez. */
  readonly nombresMonitores = computed(() =>
    new Map(this.monitores().map(m => [m.id, `${m.nombre} ${m.apellido ?? ''}`.trim()])),
  );

  // --- Creación ---
  readonly guardando = signal(false);
  readonly errorCreacion = signal('');
  readonly mensajeExito = signal('');

  // --- Listado: próximas actividades o, si se filtra, las de un día ---
  /** Día del filtro. Vacío = se muestran las próximas actividades. */
  readonly fecha = signal('');
  readonly actividades = signal<ActividadResponseDto[]>([]);
  readonly cargando = signal(false);
  readonly errorListado = signal('');

  constructor(
    private actividadService: ActividadService,
    private monitorService: MonitorService,
  ) {}

  ngOnInit(): void {
    this.cargarMonitores();
    this.cargarActividades();
  }

  /** Carga los monitores para el desplegable del formulario. */
  cargarMonitores(): void {
    this.monitorService.listarMonitores().subscribe({
      next: monitores => this.monitores.set(monitores),
      error: () => this.errorCreacion.set('No se han podido cargar los monitores.'),
    });
  }

  /**
   * Carga una página de las próximas actividades, o de las del día seleccionado si hay filtro.
   * @param pagina Número de página (empieza en 0).
   */
  cargarActividades(pagina = 0): void {
    this.cargando.set(true);
    this.errorListado.set('');
    const fecha = this.fecha();
    const peticion = fecha
      ? this.actividadService.buscarDisponibles(fecha, pagina)
      : this.actividadService.listarProximas(pagina);
    peticion.subscribe({
      next: resp => {
        this.actividades.set(resp.content);
        this.pagina.set(resp.number);
        this.totalPaginas.set(resp.totalPages);
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.actividades.set([]);
        // 404 = ese día no tiene actividades: no es un error
        if (error.status !== 404) {
          this.errorListado.set('No se han podido cargar las actividades.');
        }
        this.cargando.set(false);
      },
    });
  }

  cambiarFecha(fecha: string): void {
    if (fecha) {
      this.fecha.set(fecha);
      this.cargarActividades();
    }
  }

  /** Quita el filtro de fecha y vuelve a las próximas actividades. */
  quitarFiltroFecha(): void {
    this.fecha.set('');
    this.cargarActividades();
  }

  /**
   * Se ejecuta cuando el formulario emite (crear): envía la actividad a la API.
   * Si va bien, vacía el formulario y muestra las actividades del día de la nueva actividad.
   * @param datos Actividad ya validada por el formulario.
   */
  crearActividad(datos: CrearActividadRequestDto): void {
    this.guardando.set(true);
    this.errorCreacion.set('');
    this.mensajeExito.set('');

    this.actividadService.crearActividad(datos).subscribe({
      next: creada => {
        this.guardando.set(false);
        this.mensajeExito.set(`Actividad "${creada.nombre}" creada para el ${formatearFecha(creada.fechaHora, true)}.`);
        this.formulario()?.reiniciar();
        // Se recarga el listado actual (próximas o el día filtrado) para que aparezca la nueva
        this.cargarActividades();
      },
      error: (error: HttpErrorResponse) => {
        this.guardando.set(false);
        const cuerpo = error.error as { message?: string; detail?: string } | null;
        this.errorCreacion.set(cuerpo?.message ?? cuerpo?.detail ?? 'No se ha podido crear la actividad.');
      },
    });
  }

  /** Hora (HH:mm) si se filtra por día; fecha y hora completas en el listado de próximas. */
  hora(fechaHora: string): string {
    const completa = formatearFecha(fechaHora, true);
    return this.fecha() ? completa.slice(-5) : completa;
  }
}
