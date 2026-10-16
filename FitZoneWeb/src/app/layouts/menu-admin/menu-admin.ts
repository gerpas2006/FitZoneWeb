import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
imports: [RouterLink, RouterLinkActive],
  selector: 'app-menu-admin',
  styleUrl: './menu-admin.css',
  templateUrl: './menu-admin.html',
})
export class MenuAdmin {}
