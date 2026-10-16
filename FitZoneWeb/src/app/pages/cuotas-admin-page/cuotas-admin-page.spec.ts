import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CuotasAdminPage } from './cuotas-admin-page';

describe('CuotasAdminPage', () => {
  let component: CuotasAdminPage;
  let fixture: ComponentFixture<CuotasAdminPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CuotasAdminPage],
    }).compileComponents();

    fixture = TestBed.createComponent(CuotasAdminPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
