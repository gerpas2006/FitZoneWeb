import { Component, OnInit, computed, signal } from '@angular/core';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { UsuarioResponse, UsuarioService } from '../../service/usuario.service';

@Component({
  imports: [MenuAdmin, AdminHeader],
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

  listarUsuarios(): void {
    this.cargando.set(true);
    this.error.set(false);
    this.usuarioService.listarUsuarios().subscribe({
      next: usuarios => {
        this.usuarios.set(usuarios);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }

  contarPorRol(rol: string): number {
    return this.usuarios().filter(usuario => usuario.rol === rol).length;
  }
}
