import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaginaPublicaPage } from './pagina-publica-page';

describe('PaginaPublicaPage', () => {
  let component: PaginaPublicaPage;
  let fixture: ComponentFixture<PaginaPublicaPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaPublicaPage],
    }).compileComponents();

    fixture = TestBed.createComponent(PaginaPublicaPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
