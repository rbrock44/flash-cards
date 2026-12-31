import {Component, OnInit, ViewChild, ChangeDetectionStrategy, PLATFORM_ID, Inject} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {getFlashCards} from "./services/flash-card.service";
import {FlashCard, FlashcardsData, MainCategory, StartSettings, SubCategory} from "./type/flash-card.type";
import {CommonModule, isPlatformBrowser, Location} from "@angular/common";
import {FlashCardsComponent} from "./components/flash-cards/flash-cards.component";
import {StartPopupComponent} from "./components/start-popup/start-popup.component";
import {ThemeService} from "./services/theme.service";
import {ProgressService} from "./services/progress.service";
import {ProgressBackupComponent} from "./components/progress-backup/progress-backup.component";
import {cardKey} from "./utility/progress";
import {hasExamples, orderByIds, shuffle} from "./utility/deck";

@Component({
    selector: 'app-root',
    imports: [
        CommonModule,
        RouterOutlet,
        FlashCardsComponent,
        StartPopupComponent,
        ProgressBackupComponent
    ],
    providers: [],
    templateUrl: './app.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  @ViewChild('startPopup') startPopup!: StartPopupComponent;
  title = 'flash-cards';
  selectedCategory: MainCategory | undefined = undefined;
  selectedSubCategory: SubCategory | undefined = undefined;
  flashCards: FlashCard[] = [];
  data: FlashcardsData = { categories: [] };
  settings: StartSettings = {
    showQuestionFirst: true,
    isIndexOrder: true,
    showExampleAutomatically: true,
  };
  flashCardReady: boolean = false;
  cardIndex = 0;

  categoryUrlParam: string = 'category';
  subCategoryUrlParam: string = 'subCategory';
  showQuestionUrlParam: string = 'showQuestionFirst';
  isIndexOrderUrlParam: string = 'isIndexOrder';
  showExampleUrlParam: string = 'showExampleAutomatically';
  onlyDueUrlParam: string = 'onlyDue';
  idsInOrderUrlParam: string = 'idsInOrder';
  cardIndexUrlParam: string = 'cardIndex';

  constructor(
      private location: Location,
      @Inject(PLATFORM_ID) private platformId: Object,
      protected themeService: ThemeService,
      private progress: ProgressService
  ) {}

  ngOnInit(): void {
    getFlashCards().then((response) => {
      this.data = response;

      if (!isPlatformBrowser(this.platformId)) {
        // window/location is only available in the browser; the server render
        // just needs the flash card data above, not the URL-driven selection.
        return;
      }

      this.restoreFromUrl(window.location.search);

      // Slot a home entry in underneath a deck deep link so browser/mouse back lands on home.
      if (this.flashCardReady) {
        const deepLink = this.location.path();
        this.location.replaceState(this.buildUrl(this.selectedCategory?.name));
        this.location.go(deepLink);
      }
    });

    // Browser/mouse back and forward land here; show whichever view the URL now names.
    this.location.subscribe(() => {
      if (this.data.categories.length > 0) {
        this.restoreFromUrl(this.location.path().split('?')[1] ?? '');
      }
    });
  }

  private restoreFromUrl(search: string): void {
    const queryParams = new URLSearchParams(search);
    this.flashCardReady = false;
    this.selectedCategory = undefined;
    this.selectedSubCategory = undefined;
    this.cardIndex = 0;
    const categoryParam = queryParams.get(this.categoryUrlParam);
    const subCategoryParam = queryParams.get(this.subCategoryUrlParam);

    if (categoryParam) {
      this.selectedCategory = this.data.categories.find(x => x.name === categoryParam);

      if (subCategoryParam) {
        this.selectedSubCategory = this.selectedCategory!.subCategories.find(x => x.name === subCategoryParam)

        const showQuestionParam = queryParams.get(this.showQuestionUrlParam) === 'true';
        const isIndexOrderParam = queryParams.get(this.isIndexOrderUrlParam) === 'true';
        const showExampleParam = queryParams.get(this.showExampleUrlParam) === 'true';

        const idsInOrderParam = (queryParams.get(this.idsInOrderUrlParam) ?? '').split('-');

        const ind = queryParams.get(this.cardIndexUrlParam);
        const index = +(ind ? ind : '0');
        this.cardIndex = index;

        const newSettings = {
          isIndexOrder: isIndexOrderParam,
          showQuestionFirst: showQuestionParam,
          showExampleAutomatically: showExampleParam,
          onlyDue: queryParams.get(this.onlyDueUrlParam) === 'true',
        };

        this.startFlashCardsFromUrlParams(newSettings, idsInOrderParam);
      }
    }
  }

  toggleCategory(category: any, event: Event) {
    const target = event.target as HTMLElement;

    if (target.tagName === 'LI') {
      return;
    }

    if (this.selectedCategory === category) {
      this.selectedCategory = undefined;
    } else {
      this.selectedCategory = category;
    }

    this.location.replaceState(this.buildUrl(this.selectedCategory?.name));
  }

  subCategoryClick(subCategory: SubCategory) {
    this.selectedSubCategory = subCategory;
    this.startPopup.openPopup(subCategory);
  }

  homeClick(): void {
    this.flashCardReady = false;
    this.selectedCategory = undefined;
    this.selectedSubCategory = undefined;

    this.location.go(this.buildUrl());
  }

  startFlashCards(settings: StartSettings) {
    this.settings = settings;
    this.cardIndex = 0;
    const cards = settings.onlyDue
      ? this.dueCards(this.selectedCategory!, this.selectedSubCategory!)
      : this.selectedSubCategory!.flashCards;
    this.flashCards = settings.isIndexOrder ? cards : shuffle(cards);
    const ids = this.flashCards.map(x => x.id);

    this.flashCardReady = true;

    this.location.go(this.buildUrl(this.selectedCategory!.name, this.selectedSubCategory!.name, ids));
  }

  startFlashCardsFromUrlParams(settings: StartSettings, ids: string[]) {
    this.settings = settings;
    // A review link names the cards that were due when it started; the rest of the deck stays out.
    const cards = this.selectedSubCategory!.flashCards.filter(card => !settings.onlyDue || ids.includes(card.id));
    this.flashCards = orderByIds(cards, ids);

    this.flashCardReady = true;
  }

  recordAnswer({ card, knewIt }: { card: FlashCard, knewIt: boolean }): void {
    this.progress.answer(cardKey(this.selectedCategory!.id, this.selectedSubCategory!.id, card.id), knewIt);
  }

  dueCards(category: MainCategory, subCategory: SubCategory): FlashCard[] {
    return subCategory.flashCards.filter(card => this.progress.isDue(cardKey(category.id, subCategory.id, card.id)));
  }

  showExample(): boolean {
    return hasExamples(this.selectedSubCategory?.flashCards ?? []);
  }

  private buildUrl(category: string | null | undefined = '', subCategory: string | null | undefined = '', cardIdsOrdered: string[] = []): string {
    const queryParams = new URLSearchParams();

    if (category !== null && category !== undefined && category !== '') {
      queryParams.set(this.categoryUrlParam, category);
    }

    if (subCategory !== null && subCategory !== undefined && subCategory !== '') {
      queryParams.set(this.subCategoryUrlParam, subCategory);

      queryParams.set(this.showQuestionUrlParam, this.settings.showQuestionFirst ? 'true' : 'false');
      queryParams.set(this.isIndexOrderUrlParam, this.settings.isIndexOrder ? 'true' : 'false');
      queryParams.set(this.showExampleUrlParam, this.settings.showExampleAutomatically ? 'true' : 'false');
      if (this.settings.onlyDue) {
        queryParams.set(this.onlyDueUrlParam, 'true');
      }
      queryParams.set(this.idsInOrderUrlParam, cardIdsOrdered.join('-'));

    }

    const end = queryParams.toString();
    if (end !== '') {
      return `${location.pathname}?${queryParams.toString()}`;
    } else {
      return location.pathname;
    }
  }
}
