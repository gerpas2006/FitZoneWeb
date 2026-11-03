import { Component } from '@angular/core';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';

@Component({
  imports: [MenuAdmin, AdminHeader],
  selector: 'app-planes-admin-page',
  styleUrl: './planes-admin-page.css',
  templateUrl: './planes-admin-page.html',
})
export class PlanesAdminPage {}
