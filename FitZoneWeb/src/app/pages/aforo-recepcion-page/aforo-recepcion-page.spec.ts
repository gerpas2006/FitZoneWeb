import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AforoRecepcionPage } from './aforo-recepcion-page';

describe('AforoRecepcionPage', () => {
  let component: AforoRecepcionPage;
  let fixture: ComponentFixture<AforoRecepcionPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AforoRecepcionPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AforoRecepcionPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
