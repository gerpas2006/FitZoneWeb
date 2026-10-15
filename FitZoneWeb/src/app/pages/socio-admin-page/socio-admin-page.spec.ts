import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SocioAdminPage } from './socio-admin-page';

describe('SocioAdminPage', () => {
  let component: SocioAdminPage;
  let fixture: ComponentFixture<SocioAdminPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SocioAdminPage],
    }).compileComponents();

    fixture = TestBed.createComponent(SocioAdminPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
