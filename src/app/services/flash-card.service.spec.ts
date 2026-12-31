import { getFlashCards } from './flash-card.service';

describe('getFlashCards', () => {
  const respond = (response: Partial<Response>) => vi.spyOn(window, 'fetch').mockResolvedValue(response as Response);

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });
  afterEach(() => vi.restoreAllMocks());

  it('should return the decks from the API', async () => {
    const data = { categories: [{ id: '9', name: 'Spanish', subCategories: [] }] };
    const fetch = respond({ ok: true, json: () => Promise.resolve(data) });

    expect(await getFlashCards()).toEqual(data);
    expect(fetch.mock.calls[0][0]).toBe('https://home-page-api.ryan-brock.com/flash-cards');
  });

  [
    { name: 'there is no connection', fail: () => vi.spyOn(window, 'fetch').mockRejectedValue(new TypeError('Failed to fetch')) },
    { name: 'the API answers with an error', fail: () => respond({ ok: false, status: 500, json: () => Promise.resolve({ error: 'x' }) }) },
    { name: 'the answer is not JSON', fail: () => respond({ ok: true, json: () => Promise.reject(new SyntaxError('bad')) }) }
  ].forEach(({ name, fail }) => {
    it(`should fall back to only the built-in decks when ${name}`, async () => {
      fail();

      const data = await getFlashCards();

      expect(data.isBuiltIn).toBe(true);
      expect(data.categories.map(category => category.name)).toEqual(['Medical Coding']);
    });
  });
});
