import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { Progress } from '../type/progress.type';
import { answerCard, isDue, mergeProgress, parseBackup, readCards, toBackup } from '../utility/progress';

const STORAGE_KEY = 'flash-cards-progress';

@Injectable({ providedIn: 'root' })
export class ProgressService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly cards = signal<Progress>(this.load());

  answer(key: string, knewIt: boolean): void {
    this.save({ ...this.cards(), [key]: answerCard(this.cards()[key], knewIt, new Date()) });
  }

  isDue(key: string): boolean {
    return isDue(this.cards()[key], new Date());
  }

  export(): string {
    return JSON.stringify(toBackup(this.cards()), null, 2);
  }

  /** Adds a backup to what is already here and returns how many cards it held. */
  import(text: string): number {
    const incoming = parseBackup(text);
    this.save(mergeProgress(this.cards(), incoming));
    return Object.keys(incoming).length;
  }

  private load(): Progress {
    if (!this.isBrowser) {
      return {};
    }
    try {
      return readCards(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}'));
    } catch {
      return {};
    }
  }

  private save(cards: Progress): void {
    this.cards.set(cards);
    if (!this.isBrowser) {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
    } catch {
      // Storage is full or blocked; progress still counts until the page closes.
    }
  }
}
