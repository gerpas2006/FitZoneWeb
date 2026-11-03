import { Component } from '@angular/core';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';

@Component({
  imports: [MenuAdmin, AdminHeader],
  selector: 'app-informes-admin-page',
  styleUrl: './informes-admin-page.css',
  templateUrl: './informes-admin-page.html',
})
export class InformesAdminPage {}
