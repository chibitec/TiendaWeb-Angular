import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Adminproductos } from './adminproductos';

describe('Adminproductos', () => {
  let component: Adminproductos;
  let fixture: ComponentFixture<Adminproductos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Adminproductos],
    }).compileComponents();

    fixture = TestBed.createComponent(Adminproductos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
