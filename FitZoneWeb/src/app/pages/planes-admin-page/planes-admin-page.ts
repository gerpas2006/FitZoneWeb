import { Component, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { MenuAdmin } from '../../layouts/menu-admin/menu-admin';
import { AdminHeader } from '../../layouts/admin-header/admin-header';
import { PlanService } from '../../service/plan.service';
import { PlanResponseDto } from '../../dto/planResponse.dto';

@Component({
  imports: [MenuAdmin, AdminHeader, DecimalPipe],
  selector: 'app-planes-admin-page',
  styleUrl: './planes-admin-page.css',
  templateUrl: './planes-admin-page.html',
})
export class PlanesAdminPage implements OnInit {
  planes = signal<PlanResponseDto[]>([]);

  constructor(private planService: PlanService) {}

  ngOnInit(): void {
    this.listarPlanes();
  }

  listarPlanes(): void {
    this.planService.listarPlanes().subscribe(planes => {
      this.planes.set(planes);
    });
  }
}
