import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StartPopupComponent } from './start-popup.component';

describe('StartPopupComponent', () => {
  let component: StartPopupComponent;
  let fixture: ComponentFixture<StartPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StartPopupComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StartPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should offer a due-only round only while cards are due', () => {
    const started: (boolean | undefined)[] = [];
    component.startFlashCards.subscribe(settings => started.push(settings.onlyDue));
    const option = () => fixture.nativeElement.querySelector('[formControlName="onlyDue"]') as HTMLInputElement | null;

    fixture.componentRef.setInput('dueCount', 2);
    component.openPopup({ id: '1', name: 'Verbs', flashCards: [] });
    fixture.detectChanges();
    option()!.click();
    component.start();

    fixture.componentRef.setInput('dueCount', 0);
    component.openPopup({ id: '1', name: 'Verbs', flashCards: [] });
    fixture.detectChanges();
    expect(option()).toBeNull();
    component.start();

    expect(started).toEqual([true, false]);
  });
});
