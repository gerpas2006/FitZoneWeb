import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CuotasSocioPage } from './cuotas-socio-page';

describe('CuotasSocioPage', () => {
  let component: CuotasSocioPage;
  let fixture: ComponentFixture<CuotasSocioPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CuotasSocioPage],
    }).compileComponents();

    fixture = TestBed.createComponent(CuotasSocioPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
