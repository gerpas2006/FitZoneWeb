import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReservasSocioPage } from './reservas-socio-page';

describe('ReservasSocioPage', () => {
  let component: ReservasSocioPage;
  let fixture: ComponentFixture<ReservasSocioPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReservasSocioPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ReservasSocioPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
