import { CardProgress } from '../type/progress.type';
import { answerCard, cardKey, isDue, mergeProgress, parseBackup, readCards, toBackup } from './progress';

const card = (last: string, right = 1, wrong = 0): CardProgress => ({ right, wrong, last: `${last}T12:00:00.000Z`, step: 1, due: last });

describe('progress', () => {
  it('should tell cards with the same id in different decks apart', () => {
    expect(cardKey('1', '1-1', '5')).not.toBe(cardKey('1', '1-2', '5'));
  });

  it('should count right and wrong answers', () => {
    const now = new Date('2026-01-02T03:04:05Z');
    const first = answerCard(undefined, true, now);

    expect(first).toMatchObject({ right: 1, wrong: 0, last: '2026-01-02T03:04:05.000Z' });
    expect(answerCard(first, false, now)).toMatchObject({ right: 1, wrong: 1 });
  });

  it('should merge a backup, keeping the newer answer for shared cards', () => {
    const merged = mergeProgress(
      { shared: card('2026-01-05', 5), here: card('2026-01-01') },
      { shared: card('2026-01-02', 2), there: card('2026-01-03') }
    );

    expect(Object.keys(merged).sort()).toEqual(['here', 'shared', 'there']);
    expect(merged['shared'].right).toBe(5);
    expect(mergeProgress(merged, { shared: card('2026-01-09', 9) })['shared'].right).toBe(9);
  });

  it('should read back its own backup', () => {
    const cards = { a: card('2026-01-05') };

    expect(parseBackup(JSON.stringify(toBackup(cards)))).toEqual(cards);
  });

  it('should turn down files that are not a backup', () => {
    for (const text of ['', 'hello', 'null', '[]', '{}', '{"app":"other","version":1,"cards":{}}', '{"app":"flash-cards","version":2}']) {
      expect(() => parseBackup(text)).toThrow('not a Flash Cards progress backup');
    }
  });

  it('should leave out damaged cards', () => {
    expect(readCards({ ok: card('2026-01-05'), a: null, b: 'x', c: { right: -1, wrong: 0, last: '2026-01-01' }, d: { right: 1, wrong: 0, last: 'never' }, e: { ...card('2026-01-05'), due: 'soon' } }))
      .toEqual({ ok: card('2026-01-05') });
    expect(readCards(null)).toEqual({});
    expect(readCards([1])).toEqual({});
  });
});

describe('review schedule', () => {
  const day = (date: number) => new Date(2026, 0, date, 22, 30);

  it('should wait longer after each right answer, up to 30 days', () => {
    let card = answerCard(undefined, true, day(1));
    const dues = [card.due];
    for (let i = 0; i < 5; i++) {
      const [year, month, date] = card.due.split('-').map(Number);
      card = answerCard(card, true, new Date(year, month - 1, date));
      dues.push(card.due);
    }

    expect(dues).toEqual(['2026-01-02', '2026-01-05', '2026-01-12', '2026-01-26', '2026-02-25', '2026-03-27']);
  });

  it('should make a missed card due the same day and start its waits over', () => {
    const known = answerCard(answerCard(undefined, true, day(1)), true, day(2));
    const missed = answerCard(known, false, day(3));

    expect(isDue(missed, day(3))).toBe(true);
    expect(answerCard(missed, true, day(3)).due).toBe('2026-01-04');
  });

  it('should not stretch the wait when a card is practiced early', () => {
    const first = answerCard(undefined, true, day(1));
    const again = answerCard(first, true, day(1));

    expect(again.due).toBe(first.due);
    expect(again.step).toBe(first.step);
    expect(again.right).toBe(2);
  });

  it('should be due from its day on, and never when it has not been studied', () => {
    const card = answerCard(undefined, true, day(1));

    expect(isDue(card, day(1))).toBe(false);
    expect(isDue(card, day(2))).toBe(true);
    expect(isDue(card, day(20))).toBe(true);
    expect(isDue(undefined, day(1))).toBe(false);
  });
});
