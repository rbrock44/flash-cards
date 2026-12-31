import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FlashCardsComponent } from './flash-cards.component';

describe('FlashCardsComponent', () => {
  let fixture: ComponentFixture<FlashCardsComponent>;

  const element = (selector: string): HTMLElement | null => fixture.nativeElement.querySelector(selector);
  const click = (selector: string) => {
    element(selector)!.click();
    fixture.detectChanges();
  };
  const card = () => element('.flash-card-button')!.textContent!.trim();
  const open = (inputs: Partial<FlashCardsComponent> = {}) => {
    fixture = TestBed.createComponent(FlashCardsComponent);
    fixture.componentRef.setInput('flashCards', [
      { id: '1', question: 'derm-', answer: 'Skin' },
      { id: '2', question: '-ic', answer: 'pertaining to', example: 'hepatic', type: 'adjective' },
    ]);
    Object.entries(inputs).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlashCardsComponent],
      providers: [provideLocationMocks()],
    }).compileComponents();
  });

  it('should flip between question and answer', () => {
    open();
    expect(card()).toBe('derm-');

    click('.flash-card-button');
    expect(card()).toBe('Skin');

    click('.flash-card-button');
    expect(card()).toBe('derm-');
  });

  it('should start on the answer when asked to', () => {
    open({ showQuestionFirst: false });

    expect(card()).toBe('Skin');
  });

  it('should show each new card question side up and stop at both ends', () => {
    open();
    click('.left-arrow');
    expect(element('.progress-info')!.textContent).toBe('1/2');

    click('.flash-card-button');
    click('.right-arrow');
    expect(card()).toContain('-ic');

    click('.right-arrow');
    expect(element('.progress-info')!.textContent).toBe('2/2');
  });

  it('should keep the current card in the address', () => {
    open();
    click('.right-arrow');

    expect(TestBed.inject(Location).path()).toContain('cardIndex=1');
  });

  it('should reveal the example without flipping the card', () => {
    open({ currentIndex: 1, showExampleAutomatically: false });
    expect(element('.example-button')!.textContent!.trim()).toBe('Example');

    click('.example-button');
    expect(element('.example-button')!.textContent!.trim()).toBe('hepatic');
    expect(card()).toContain('-ic');
  });

  it('should show the word type only with the answer', () => {
    open({ currentIndex: 1 });
    expect(element('.type-container')).toBeNull();

    click('.flash-card-button');
    expect(element('.type-container')!.textContent!.trim()).toBe('adjective');
  });

  it('should offer marking only once the card is flipped, then move on', () => {
    open();
    const answers: string[] = [];
    fixture.componentInstance.answered.subscribe(({ card, knewIt }) => answers.push(`${card.id}:${knewIt}`));
    expect(element('.got-it')).toBeNull();

    click('.flash-card-button');
    click('.got-it');
    expect(card()).toContain('-ic');
    expect(element('.got-it')).toBeNull();

    click('.flash-card-button');
    click('.missed');
    expect(answers).toEqual(['1:true', '2:false']);
  });

  it('should not count the last card twice', () => {
    open({ currentIndex: 1 });
    click('.flash-card-button');
    click('.got-it');

    expect(element('.got-it')).toBeNull();
  });
});
