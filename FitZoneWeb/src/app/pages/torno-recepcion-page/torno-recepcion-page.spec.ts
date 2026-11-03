import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TornoRecepcionPage } from './torno-recepcion-page';

describe('TornoRecepcionPage', () => {
  let component: TornoRecepcionPage;
  let fixture: ComponentFixture<TornoRecepcionPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TornoRecepcionPage],
    }).compileComponents();

    fixture = TestBed.createComponent(TornoRecepcionPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
