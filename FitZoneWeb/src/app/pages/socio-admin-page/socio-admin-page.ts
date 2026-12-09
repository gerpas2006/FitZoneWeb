import { Component, OnInit, signal, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';
import { UsuarioService } from '../../service/usuario.service';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { SocioService } from '../../service/socio.service';
import { PlanService } from '../../service/plan.service';
import { SocioFiltradoDto } from '../../dto/socioFiltrado.dto';
import { SocioEditarDto } from '../../dto/socioEditar.dto';
import { SocioResponseDto } from '../../dto/socioResponse.dto';
import { PlanResponseDto } from '../../dto/planResponse.dto';
import { CuotaResponseDto } from '../../dto/cuotaResponse.dto';
import { RegistroPage } from '../registro-page/registro-page';
import { SocioEditarForm } from '../../components/socio-editar-form/socio-editar-form';
import { Paginador } from '../../components/paginador/paginador';
import { formatearFecha } from '../../utils/formatear-fecha';

/**
 * Página de socios para ADMIN y RECEPCION.
 *
 * Recepción puede dar de alta, consultar la ficha con el historial de cuotas y editar socios.
 * Solo el administrador puede crear usuarios internos y activar/desactivar socios.
 *
 * Permite listar y filtrar socios, ver su ficha con el historial de cuotas paginado,
 * editarlos, activarlos/desactivarlos y dar de alta socios y usuarios de recepción.
 */
@Component({
  imports: [MenuRecepcion, MenuAdmin, AdminHeader, FormsModule, RegistroPage, SocioEditarForm, Paginador],
  selector: 'app-socio-admin-page',
  styleUrl: './socio-admin-page.css',
  templateUrl: './socio-admin-page.html',
})
export class SocioAdminPage implements OnInit {
  /** El menú lateral cambia según el rol (la página la usan ADMIN y RECEPCION). */
  protected readonly esAdmin = inject(UsuarioService).tieneRol('ADMIN');

  /** Se expone la función para poder usarla en la plantilla. */
  readonly formatearFecha = formatearFecha;

  // --- Datos que se muestran en la página ---
  listaSocios = signal<SocioResponseDto[]>([]);
  planes = signal<PlanResponseDto[]>([]);

  // --- Paginación del listado de socios (la hace el servidor) ---
  /** Socios por página. */
  readonly tamanioPagina = 10;
  paginaSocios = signal(0);
  totalPaginasSocios = signal(0);
  totalSocios = signal(0);
  cargandoSocios = signal(false);
  errorSocios = signal('');
  /** Filtro aplicado; se guarda para mantenerlo al cambiar de página. */
  private filtroActual: SocioFiltradoDto = {};

  // --- Estado de los paneles y ventanas ---
  filtrosAbiertos = signal(false);
  fichaAbierta = signal(false);
  edicionAbierta = signal(false);
  registroAbierto = signal<'socio' | 'usuario' | null>(null);
  socioSeleccionado = signal<SocioResponseDto | null>(null);

  // --- Historial de cuotas del socio seleccionado (paginado desde la API) ---
  cuotasSocio = signal<CuotaResponseDto[]>([]);
  paginaCuotas = signal(0);
  totalPaginasCuotas = signal(0);
  cargandoCuotas = signal(false);

  // --- Estado del formulario de edición (se pasa al componente hijo con input()) ---
  guardandoEdicion = signal(false);
  errorEdicion = signal('');

  constructor(
    private socioService: SocioService,
    private planService: PlanService,
  ) {}

  ngOnInit(): void {
    this.listarSocios();
    this.listarPlanes();
  }

  /** Abre el formulario de registro en modo "socio". */
  crearSocio(): void {
    this.registroAbierto.set('socio');
  }

  /** Abre el formulario de registro en modo "usuario de recepción". */
  crearUsuario(): void {
    this.registroAbierto.set('usuario');
  }

  /** Se ejecuta cuando el formulario de registro emite (cerrar). */
  cerrarRegistro(): void {
    this.registroAbierto.set(null);
  }

  /** Se ejecuta cuando el formulario de registro emite (registrado): se recarga el listado. */
  registroCompletado(): void {
    this.cargarPaginaSocios(this.paginaSocios());
    this.listarPlanes();
  }

  /** Carga la primera página del listado de socios. */
  listarSocios(): void {
    this.cargarPaginaSocios(0);
  }

  /**
   * Pide a la API una página de socios con el filtro actual.
   * La página, el tamaño y los filtros viajan como parámetros de la URL
   * (?page=0&size=10&sort=fechaAlta,asc&estado=ACTIVO...).
   * @param pagina Número de página (empieza en 0).
   */
  cargarPaginaSocios(pagina: number): void {
    this.cargandoSocios.set(true);
    this.errorSocios.set('');
    this.socioService.filtrar(this.filtroActual, pagina, this.tamanioPagina).subscribe({
      next: resp => {
        this.listaSocios.set(resp.content);
        this.paginaSocios.set(resp.number);
        this.totalPaginasSocios.set(resp.totalPages);
        this.totalSocios.set(resp.totalElements);
        this.cargandoSocios.set(false);
      },
      error: () => {
        this.listaSocios.set([]);
        this.totalPaginasSocios.set(0);
        this.totalSocios.set(0);
        this.errorSocios.set('No se han podido cargar los socios.');
        this.cargandoSocios.set(false);
      },
    });
  }

  /** Carga los planes para los desplegables de filtro y edición. */
  listarPlanes(): void {
    this.planService.listarPlanes().subscribe(planes => {
      this.planes.set(planes);
    });
  }

  alternarFiltros(): void {
    this.filtrosAbiertos.update(abiertos => !abiertos);
  }

  /**
   * Ejecuta la acción elegida en el desplegable de cada fila.
   * @param socio Socio de la fila.
   * @param accion 'FICHA' para ver la ficha o 'EDITAR' para abrir el formulario de edición.
   */
  seleccionarAccion(socio: SocioResponseDto, accion: string): void {
    if (accion === 'FICHA') {
      this.socioService.buscarFichaSocio(socio.id).subscribe(ficha => {
        this.socioSeleccionado.set(ficha);
        this.fichaAbierta.set(true);
        this.cargarCuotasSocio(ficha.id, 0);
      });
    }

    if (accion === 'EDITAR') {
      // Se piden los datos actualizados del socio antes de abrir el formulario
      this.socioService.buscarFichaSocio(socio.id).subscribe(ficha => {
        this.socioSeleccionado.set(ficha);
        this.errorEdicion.set('');
        this.edicionAbierta.set(true);
      });
    }
  }

  /**
   * Carga una página del historial de cuotas del socio (paginación en el servidor).
   * @param id Id del socio.
   * @param pagina Número de página, empezando en 0.
   */
  cargarCuotasSocio(id: string, pagina: number): void {
    this.cargandoCuotas.set(true);
    this.socioService.listarCuotasSocio(id, pagina).subscribe({
      next: resp => {
        this.cuotasSocio.set(resp.content);
        this.paginaCuotas.set(resp.number);
        this.totalPaginasCuotas.set(resp.totalPages);
        this.cargandoCuotas.set(false);
      },
      error: () => {
        this.cuotasSocio.set([]);
        this.totalPaginasCuotas.set(0);
        this.cargandoCuotas.set(false);
      },
    });
  }

  /**
   * Se ejecuta cuando el paginador emite (cambiarPagina): carga esa página del historial.
   * @param pagina Página a cargar (empieza en 0).
   */
  irAPaginaCuotas(pagina: number): void {
    const socio = this.socioSeleccionado();
    if (socio) {
      this.cargarCuotasSocio(socio.id, pagina);
    }
  }

  /** Cierra la ficha y el formulario de edición. */
  cerrarPaneles(): void {
    this.fichaAbierta.set(false);
    this.edicionAbierta.set(false);
    this.socioSeleccionado.set(null);
    this.cuotasSocio.set([]);
  }

  /**
   * Recibe los datos del formulario hijo (output "guardar") y los envía a la API con PUT.
   * @param datos Datos ya validados por el formulario.
   */
  guardarEdicion(datos: SocioEditarDto): void {
    const socio = this.socioSeleccionado();
    if (!socio || !window.confirm(`¿Quieres guardar los cambios de ${socio.nombre} ${socio.apellidos}?`)) {
      return;
    }

    this.guardandoEdicion.set(true);
    this.errorEdicion.set('');

    this.socioService.editarSocio(socio.id, datos).subscribe({
      next: socioActualizado => {
        // Se sustituye el socio editado en la lista sin volver a pedirla entera
        this.listaSocios.update(socios =>
          socios.map(socioActual =>
            socioActual.id === socioActualizado.id ? socioActualizado : socioActual,
          ),
        );
        this.guardandoEdicion.set(false);
        this.cerrarPaneles();
      },
      error: (error: HttpErrorResponse) => {
        // Se muestra el mensaje del servidor dentro del formulario
        const cuerpo = error.error as { message?: string; detail?: string } | null;
        this.errorEdicion.set(cuerpo?.detail ?? cuerpo?.message ?? 'No se han podido guardar los cambios.');
        this.guardandoEdicion.set(false);
      },
    });
  }

  /**
   * Activa o desactiva un socio (PATCH) tras pedir confirmación.
   * @param socio Socio de la fila.
   * @param estadoSeleccionado Estado elegido en el desplegable.
   */
  cambiarEstado(socio: SocioResponseDto, estadoSeleccionado: string): void {
    if (estadoSeleccionado === socio.estado) {
      return;
    }

    if (!window.confirm(`¿Quieres cambiar el estado de ${socio.nombre} a ${estadoSeleccionado}?`)) {
      return;
    }

    this.socioService.cambiarEstado(socio.id).subscribe(socioActualizado => {
      this.listaSocios.update(socios =>
        socios.map(socioActual =>
          socioActual.id === socioActualizado.id ? socioActualizado : socioActual,
        ),
      );
    });
  }

  /**
   * Envía los filtros a la API como parámetros de la URL.
   * Los campos vacíos se mandan como undefined para que el servicio no los incluya.
   */
  filtrarSocios(
    nombre: string,
    dni: string,
    estado: string,
    fechaInicio: string,
    fechaFin: string,
    planId: string,
  ): void {
    const filtro: SocioFiltradoDto = {
      nombre: nombre.trim() || undefined,
      dni: dni.trim() || undefined,
      estado: estado || undefined,
      fechaInicio: fechaInicio || undefined,
      fechaFin: fechaFin || undefined,
      planId: planId || undefined,
    };

    // Al cambiar el filtro se vuelve a la primera página
    this.filtroActual = filtro;
    this.cargarPaginaSocios(0);
  }

  /** Quita todos los filtros y vuelve a mostrar todos los socios desde la primera página. */
  limpiarFiltros(): void {
    this.filtroActual = {};
    this.cargarPaginaSocios(0);
  }
}
