import { Component } from '@angular/core';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';

@Component({
  imports: [MenuAdmin, AdminHeader],
  selector: 'app-cuotas-admin-page',
  styleUrl: './cuotas-admin-page.css',
  templateUrl: './cuotas-admin-page.html',
})
export class CuotasAdminPage {}
