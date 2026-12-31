# Flash Cards

> This project hosts flashcards used to help study <br/>
> [Live - Flash Cards](https://flash-cards.ryan-brock.com/)

![preview](/screenshots/main.png)

---

## Table of Contents

- [What's My Purpose?](#whats-my-purpose)
- [How to Use](#how-to-use)
- [Technologies](#technologies)
- [Getting Started (Local Setup)](#getting-started-local-setup)
  - [Run Locally](#run-locally)
  - [Test](#test)
  - [GitHub Actions](#github-actions)
  - [Build](#build)
  - [Deploy](#deploy)
- [How to Contribute](#how-to-contribute)

---

## What's My Purpose?

This is a prerendered single-page Angular frontend project powered by a single json file located in this [repo](https://github.com/rbrock44/flash-cards-data) <br/>
It's purpose was to assist my girlfriend going through a medical coding class. It's been set up to expand far beyond that with several variations of a flash card (per category).

Decks live as one `flash-card-data.json` file in that sibling repo, shaped as `categories -> subCategories -> flashCards`, where each flash card is `{ id, question, answer, example?, type? }`. This app doesn't read that file directly - it calls the `home-page-api` service, which fetches the raw JSON off `flash-cards-data`'s `master` branch on every request. To add or update a deck, edit `flash-card-data.json` in [flash-cards-data](https://github.com/rbrock44/flash-cards-data) and open a PR there; once it's merged to `master` the new cards show up here on the next load, no redeploy of this app needed.

---

## How to Use

- `Select MainCategory` - Select any main category (EX: Medical)
- `Select SubCategory` - Select any sub category (EX: 100 Word Parts)
- `Start - Select Options` - Select start options then click `Start` button
- `Flash Card`
    - `Home` button - goes back to home screen
    - Forward and backward arrows - to navigate through flash cards
    - Answer/Question - click this blue/green flashcard to see the other side
    - `Missed` / `Got it` - shown once the card is flipped, saves how you did and moves on
- `Due` cards - a card you got right comes back after 1, 3, 7, 14, then 30 days, and a missed card is due again the same day. Decks show how many cards are due, and the start options can limit a round to them
- `Back up` / `Restore` - progress is kept in this browser only; `Back up` downloads it as a file and `Restore` adds a file to what is already there, keeping the newer answer for each card

Screenshots:
![main category](/screenshots/main-category.png)
![start](/screenshots/start.png)
![flash card](/screenshots/flash-card.png)
![flash card answer](/screenshots/flash-card-answer.png)

---

## Technologies

- Framework: `Angular 22`
- Language: `TypeScript 6`
- Testing: `Vitest 5`
- Runtime: `Node 24`
- Deployment: `GitHub Pages`

---

## Getting Started (Local Setup)

- Install [Node](https://nodejs.org/en) 24 (pinned in `.nvmrc`)
- Clone the [repo](https://github.com/rbrock44/flash-cards)

### Run Locally

```
npm install
npm start
```

Opens at `http://localhost:4200`.

### Test

```
npm test
```

Unit tests run with Vitest.

### GitHub Actions

- `deploy.yml`
    - Trigger: push to `master`
    - Steps: installs dependencies, runs unit tests (`ng test --watch=false`), builds with `npm run deploy`, adds the `CNAME`, publishes `dist/flash-cards/browser` to GitHub Pages

### Build

```
npm run build
```

Output goes to `dist/flash-cards/`.

### Deploy

Pushing to `master` deploys through GitHub Actions. `npm run prod` builds and publishes from your machine with `gh-pages`, but CI is the normal path.

---

## How to Contribute

Found a typo or a small, obvious fix? Open a PR directly.
Want to change behavior or add something bigger? Open an issue first so we can talk it through before you put in the work.
