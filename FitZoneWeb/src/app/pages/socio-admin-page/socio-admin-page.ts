import { Component } from '@angular/core';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';

@Component({
  imports: [MenuAdmin, AdminHeader],
  selector: 'app-socio-admin-page',
  styleUrl: './socio-admin-page.css',
  templateUrl: './socio-admin-page.html',
})
export class SocioAdminPage {}
