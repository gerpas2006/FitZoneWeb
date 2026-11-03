import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FichaSocioPage } from './ficha-socio-page';

describe('FichaSocioPage', () => {
  let component: FichaSocioPage;
  let fixture: ComponentFixture<FichaSocioPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FichaSocioPage],
    }).compileComponents();

    fixture = TestBed.createComponent(FichaSocioPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
