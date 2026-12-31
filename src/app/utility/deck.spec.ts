import { FlashCard } from '../type/flash-card.type';
import { hasExamples, orderByIds, shuffle } from './deck';

const cards: FlashCard[] = ['a', 'b', 'c', 'd'].map(id => ({ id, question: `q-${id}`, answer: `a-${id}` }));
const ids = (deck: FlashCard[]) => deck.map(card => card.id).join('');

describe('shuffle', () => {
  it('should keep every card exactly once', () => {
    expect(ids(shuffle(cards)).split('').sort().join('')).toBe('abcd');
  });

  it('should follow the random numbers it is given', () => {
    expect(ids(shuffle(cards, () => 0))).toBe('bcda');
    expect(ids(shuffle(cards, () => 0.999))).toBe('abcd');
  });

  it('should leave the original deck in order', () => {
    shuffle(cards, () => 0);

    expect(ids(cards)).toBe('abcd');
  });

  it('should cope with empty and single-card decks', () => {
    expect(shuffle([])).toEqual([]);
    expect(ids(shuffle(cards.slice(0, 1)))).toBe('a');
  });
});

describe('orderByIds', () => {
  it('should put the cards in the order of the link', () => {
    expect(ids(orderByIds(cards, ['c', 'a', 'd', 'b']))).toBe('cadb');
    expect(ids(cards)).toBe('abcd');
  });

  it('should keep cards added since the link was made, and ignore ones since removed', () => {
    expect(ids(orderByIds(cards, ['d', 'gone', 'a']))).toBe('bcda');
  });

  it('should keep deck order when the link names no cards', () => {
    expect(ids(orderByIds(cards, ['']))).toBe('abcd');
  });
});

describe('hasExamples', () => {
  it('should only count examples with something in them', () => {
    expect(hasExamples(cards)).toBe(false);
    expect(hasExamples([...cards, { id: 'e', question: 'q', answer: 'a', example: '  ' }])).toBe(false);
    expect(hasExamples([...cards, { id: 'e', question: 'q', answer: 'a', example: 'dermal' }])).toBe(true);
  });
});
