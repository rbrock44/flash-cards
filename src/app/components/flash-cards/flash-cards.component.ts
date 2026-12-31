import {CommonModule, Location} from '@angular/common';
import {Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy} from '@angular/core';
import {FlashCard} from '../../type/flash-card.type';

@Component({
    imports: [CommonModule],
    selector: 'app-flash-cards',
    templateUrl: './flash-cards.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./flash-cards.component.scss']
})
export class FlashCardsComponent implements OnInit {
  @Input() flashCards: FlashCard[] = [];
  @Input() currentIndex: number = 0; // Initialize at 0 for the first flashcard
  @Input() showQuestionFirst: boolean = true;
  @Input() showExampleAutomatically: boolean = true;

  @Output() answered = new EventEmitter<{ card: FlashCard, knewIt: boolean }>();

  isQuestionVisible: boolean = this.showQuestionFirst;
  isExampleVisible: boolean = this.showExampleAutomatically;

  isAnswered: boolean = false;

  cardIndexUrlParam: string = 'cardIndex';

  constructor(private location: Location) {}

  ngOnInit() {
    this.isQuestionVisible = this.showQuestionFirst;
    this.isExampleVisible = this.showExampleAutomatically;
  }

  goToPrevious() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.resetQuestionAnswer();
      this.resetExample();

      this.replaceUrlParam(this.currentIndex);
    } else {
      // set to end ??
    }
  }

  goToNext() {
    if (this.currentIndex < this.flashCards.length - 1) {
      this.currentIndex++;
      this.resetQuestionAnswer();
      this.resetExample();

      this.replaceUrlParam(this.currentIndex);
    } else {
      // reshuffle cards
    }
  }

  answer(knewIt: boolean) {
    this.answered.emit({ card: this.flashCards[this.currentIndex], knewIt });
    this.isAnswered = true;
    this.goToNext();
  }

  /** Marking a card only makes sense once both sides have been seen. */
  canAnswer(): boolean {
    return !this.isAnswered && this.isQuestionVisible !== this.showQuestionFirst;
  }

  toggleQuestionAnswer(event: any) {
    if (event.target.classList.contains('example-button')) {
      return;
    }
    this.isQuestionVisible = !this.isQuestionVisible;
  }

  toggleExample(event: any) {
    event.preventDefault();
    this.isExampleVisible = !this.isExampleVisible;
  }

  resetQuestionAnswer() {
    this.isQuestionVisible = this.showQuestionFirst;
    this.isAnswered = false;
  }

  resetExample() {
    this.isExampleVisible = this.showExampleAutomatically;
  }

  showExample(): boolean {
    return this.isQuestionVisible &&
      this.flashCards[this.currentIndex].example != undefined &&
      (this.flashCards[this.currentIndex].example ?? '').trim().length > 0
  }

  showType(): boolean {
    return !this.isQuestionVisible &&
      this.flashCards[this.currentIndex].type != undefined
  }

  private replaceUrlParam(index: number): void {
    const url = this.buildUrl(index.toString());
    this.location.replaceState(url);
  }

  private buildUrl(index: string): string {
    const queryParams = new URLSearchParams(window.location.search);
    queryParams.set(this.cardIndexUrlParam, index);

    return `${location.pathname}?${queryParams.toString()}`;
  }
}
