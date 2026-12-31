import { CardProgress } from '../type/progress.type';
import { answerCard, cardKey, mergeProgress, parseBackup, readCards, toBackup } from './progress';

const card = (last: string, right = 1, wrong = 0): CardProgress => ({ right, wrong, last: `${last}T12:00:00.000Z` });

describe('progress', () => {
  it('should tell cards with the same id in different decks apart', () => {
    expect(cardKey('1', '1-1', '5')).not.toBe(cardKey('1', '1-2', '5'));
  });

  it('should count right and wrong answers', () => {
    const now = new Date('2026-01-02T03:04:05Z');
    const first = answerCard(undefined, true, now);

    expect(first).toEqual({ right: 1, wrong: 0, last: '2026-01-02T03:04:05.000Z' });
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
    expect(readCards({ ok: card('2026-01-05'), a: null, b: 'x', c: { right: -1, wrong: 0, last: '2026-01-01' }, d: { right: 1, wrong: 0, last: 'never' } }))
      .toEqual({ ok: card('2026-01-05') });
    expect(readCards(null)).toEqual({});
    expect(readCards([1])).toEqual({});
  });
});
