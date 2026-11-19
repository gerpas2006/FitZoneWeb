import { DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlanResponseDto } from '../../dto/planResponse.dto';
import { PlanService } from '../../service/plan.service';

@Component({
  imports: [RouterLink, DecimalPipe],
  selector: 'app-pagina-publica-page',
  styleUrls: ['./pagina-publica-page.css'],
  templateUrl: './pagina-publica-page.html',
})
export class PaginaPublicaPage implements OnInit {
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
