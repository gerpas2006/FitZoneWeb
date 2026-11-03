import { Component } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';

@Component({
  imports: [MenuRecepcion, AdminHeader],
  selector: 'app-aforo-recepcion-page',
  styleUrl: './aforo-recepcion-page.css',
  templateUrl: './aforo-recepcion-page.html',
})
export class AforoRecepcionPage {}
