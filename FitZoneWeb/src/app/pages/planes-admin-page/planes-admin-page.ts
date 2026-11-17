import { Component, OnInit, computed, signal } from '@angular/core';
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
  tipoPlanSeleccionado = signal('');
  tiposPlan = computed(() => [...new Set(this.planes().map(plan => plan.tipoPlan))]);
  planesFiltrados = computed(() => {
    const tipoSeleccionado = this.tipoPlanSeleccionado();

    return this.planes().filter(plan => !tipoSeleccionado || plan.tipoPlan === tipoSeleccionado);
  });

  constructor(private planService: PlanService) {}

  ngOnInit(): void {
    this.listarPlanes();
  }

  listarPlanes(): void {
    this.planService.listarPlanes().subscribe(planes => {
      this.planes.set(planes);
    });
  }

  cambiarTipoPlan(event: Event): void {
    this.tipoPlanSeleccionado.set((event.target as HTMLSelectElement).value);
  }
}
