import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AccesosAdminPage } from './accesos-admin-page';

describe('AccesosAdminPage', () => {
  let component: AccesosAdminPage;
  let fixture: ComponentFixture<AccesosAdminPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccesosAdminPage],
    }).compileComponents();

    fixture = TestBed.createComponent(AccesosAdminPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
