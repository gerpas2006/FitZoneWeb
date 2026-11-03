import { Component } from '@angular/core';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { MenuRecepcion } from '../../layouts/menu-recepcion/menu-recepcion';

@Component({
  imports: [MenuRecepcion, AdminHeader],
  selector: 'app-torno-recepcion-page',
  styleUrl: './torno-recepcion-page.css',
  templateUrl: './torno-recepcion-page.html',
})
export class TornoRecepcionPage {}
