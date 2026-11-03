import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SociosRecepcionPage } from './socios-recepcion-page';

describe('SociosRecepcionPage', () => {
  let component: SociosRecepcionPage;
  let fixture: ComponentFixture<SociosRecepcionPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SociosRecepcionPage],
    }).compileComponents();

    fixture = TestBed.createComponent(SociosRecepcionPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
