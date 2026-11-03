import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InformesAdminPage } from './informes-admin-page';

describe('InformesAdminPage', () => {
  let component: InformesAdminPage;
  let fixture: ComponentFixture<InformesAdminPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InformesAdminPage],
    }).compileComponents();

    fixture = TestBed.createComponent(InformesAdminPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
