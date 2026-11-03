import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActividadesSocioPage } from './actividades-socio-page';

describe('ActividadesSocioPage', () => {
  let component: ActividadesSocioPage;
  let fixture: ComponentFixture<ActividadesSocioPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActividadesSocioPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ActividadesSocioPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
