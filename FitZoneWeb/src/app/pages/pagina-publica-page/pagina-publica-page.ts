import { DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ActividadResponseDto } from '../../dto/actividadResponse.dto';
import { PlanResponseDto } from '../../dto/planResponse.dto';
import { ActividadService } from '../../service/actividad.service';
import { PlanService } from '../../service/plan.service';

@Component({
  imports: [RouterLink, DecimalPipe],
  selector: 'app-pagina-publica-page',
  styleUrls: ['./pagina-publica-page.css'],
  templateUrl: './pagina-publica-page.html',
})
export class PaginaPublicaPage implements OnInit {
  // Planes
  planes = signal<PlanResponseDto[]>([]);
  tipoPlanSeleccionado = signal('');
  tiposPlan = computed(() => [...new Set(this.planes().map(plan => plan.tipoPlan))]);
  planesFiltrados = computed(() => {
    const tipoSeleccionado = this.tipoPlanSeleccionado();
    return this.planes().filter(plan => !tipoSeleccionado || plan.tipoPlan === tipoSeleccionado);
  });

  // Actividades
  readonly fechaSeleccionada = signal(this.fechaLocalHoy());
  readonly actividades = signal<ActividadResponseDto[]>([]);

  constructor(
    private planService: PlanService,
    private actividadService: ActividadService
  ) {}

  ngOnInit(): void {
    this.listarPlanes();
    this.cargarActividades();
  }

  listarPlanes(): void {
    this.planService.listarPlanes().subscribe(planes => {
      this.planes.set(planes);
    });
  }

  cambiarTipoPlan(event: Event): void {
    this.tipoPlanSeleccionado.set((event.target as HTMLSelectElement).value);
  }

  cargarActividades(): void {
    this.actividades.set([]);
    this.actividadService.buscarDisponibles(this.fechaSeleccionada()).subscribe({
      next: actividades => {
        this.actividades.set([...actividades].sort(
          (a, b) => new Date(a.fechaHora).getTime() - new Date(b.fechaHora).getTime()
        ));
      },
      error: () => this.actividades.set([]),
    });
  }

  cambiarFecha(fecha: string): void {
    if (!fecha) return;
    this.fechaSeleccionada.set(fecha);
    this.cargarActividades();
  }

  porcentajeAforo(actividad: ActividadResponseDto): number {
    if (actividad.aforoMaximo <= 0) return 0;
    return Math.min(100, (actividad.reservasActuales / actividad.aforoMaximo) * 100);
  }

  esFutura(actividad: ActividadResponseDto): boolean {
    return new Date(actividad.fechaHora).getTime() > Date.now();
  }

  hora(fechaHora: string): string {
    return new Date(fechaHora).toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  private fechaLocalHoy(): string {
    const hoy = new Date();
    const zonaHoraria = hoy.getTimezoneOffset() * 60000;
    return new Date(hoy.getTime() - zonaHoraria).toISOString().slice(0, 10);
  }
}