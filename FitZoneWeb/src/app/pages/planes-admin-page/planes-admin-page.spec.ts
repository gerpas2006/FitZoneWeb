import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlanesAdminPage } from './planes-admin-page';

describe('PlanesAdminPage', () => {
  let component: PlanesAdminPage;
  let fixture: ComponentFixture<PlanesAdminPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlanesAdminPage],
    }).compileComponents();

    fixture = TestBed.createComponent(PlanesAdminPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
