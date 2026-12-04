import { Component, OnInit, computed, signal } from '@angular/core';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { UsuarioResponse, UsuarioService } from '../../service/usuario.service';
import { Paginador } from '../../components/paginador/paginador';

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

  // --- Paginación (la hace el servidor) ---
  readonly pagina = signal(0);
  readonly totalPaginas = signal(0);
  readonly totalUsuarios = signal(0);

  readonly usuariosFiltrados = computed(() => {
    const termino = this.busqueda().trim().toLocaleLowerCase();
    const rol = this.rolFiltro();

    return this.usuarios().filter(usuario => {
      const texto = `${usuario.nombre} ${usuario.apellidos} ${usuario.username}`.toLocaleLowerCase();
      return (!rol || usuario.rol === rol) && (!termino || texto.includes(termino));
    });
  });

  constructor(private usuarioService: UsuarioService) {}

  ngOnInit(): void {
    this.listarUsuarios();
  }

  /**
   * Pide a la API una página de usuarios.
   * @param pagina Número de página (empieza en 0).
   */
  listarUsuarios(pagina = 0): void {
    this.cargando.set(true);
    this.error.set(false);
    this.usuarioService.listarUsuarios(pagina).subscribe({
      next: resp => {
        this.usuarios.set(resp.content);
        this.pagina.set(resp.number);
        this.totalPaginas.set(resp.totalPages);
        this.totalUsuarios.set(resp.totalElements);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }
}
