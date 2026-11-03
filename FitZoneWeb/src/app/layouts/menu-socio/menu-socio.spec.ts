import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MenuSocio } from './menu-socio';

describe('MenuSocio', () => {
  let component: MenuSocio;
  let fixture: ComponentFixture<MenuSocio>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MenuSocio],
    }).compileComponents();

    fixture = TestBed.createComponent(MenuSocio);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
