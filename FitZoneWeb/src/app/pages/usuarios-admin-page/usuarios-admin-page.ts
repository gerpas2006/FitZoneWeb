import { Component, OnInit, computed, signal } from '@angular/core';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { UsuarioResponse, UsuarioService } from '../../service/usuario.service';
import { Paginador } from '../../components/paginador/paginador';
import { crearPaginacion, TAM_TODO } from '../../utils/paginacion';

@Component({
  imports: [MenuAdmin, AdminHeader, Paginador],
  selector: 'app-usuarios-admin-page',
  styleUrl: './usuarios-admin-page.css',
  templateUrl: './usuarios-admin-page.html',
})
export class UsuariosAdminPage implements OnInit {
  readonly roles = ['ADMIN', 'RECEPCION', 'SOCIO'];
  readonly usuarios = signal<UsuarioResponse[]>([]);
  readonly busqueda = signal('');
  readonly rolFiltro = signal('');
  readonly cargando = signal(false);
  readonly error = signal(false);

  readonly totalUsuarios = signal(0);

  readonly usuariosFiltrados = computed(() => {
    const termino = this.busqueda().trim().toLocaleLowerCase();
    const rol = this.rolFiltro();

    return this.usuarios().filter(usuario => {
      const texto = `${usuario.nombre} ${usuario.apellidos} ${usuario.username}`.toLocaleLowerCase();
      return (!rol || usuario.rol === rol) && (!termino || texto.includes(termino));
    });
  });

  // --- Paginación (en el cliente) ---
  // Se traen todos los usuarios y se pagina DESPUÉS de filtrar por rol y búsqueda,
  // para que el filtro encuentre usuarios de cualquier página.
  readonly paginacion = crearPaginacion(this.usuariosFiltrados);

  constructor(private usuarioService: UsuarioService) {}

  ngOnInit(): void {
    this.listarUsuarios();
  }

  /** Pide a la API todos los usuarios (la paginación se hace en el cliente). */
  listarUsuarios(): void {
    this.cargando.set(true);
    this.error.set(false);
    this.usuarioService.listarUsuarios(0, TAM_TODO).subscribe({
      next: resp => {
        this.usuarios.set(resp.content);
        this.totalUsuarios.set(resp.totalElements);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }

  cambiarBusqueda(texto: string): void {
    this.busqueda.set(texto);
    this.paginacion.reiniciar();
  }

  /** Quita la búsqueda y el filtro de rol. */
  limpiarFiltros(): void {
    this.busqueda.set('');
    this.rolFiltro.set('');
    this.paginacion.reiniciar();
  }

  cambiarRol(rol: string): void {
    this.rolFiltro.set(rol);
    this.paginacion.reiniciar();
  }
}
