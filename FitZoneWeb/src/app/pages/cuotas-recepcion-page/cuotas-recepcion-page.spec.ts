import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CuotasRecepcionPage } from './cuotas-recepcion-page';

describe('CuotasRecepcionPage', () => {
  let component: CuotasRecepcionPage;
  let fixture: ComponentFixture<CuotasRecepcionPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CuotasRecepcionPage],
    }).compileComponents();

    fixture = TestBed.createComponent(CuotasRecepcionPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
