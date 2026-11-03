import { Component } from '@angular/core';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';

@Component({
  imports: [MenuAdmin, AdminHeader],
  selector: 'app-accesos-admin-page',
  styleUrl: './accesos-admin-page.css',
  templateUrl: './accesos-admin-page.html',
})
export class AccesosAdminPage {}
