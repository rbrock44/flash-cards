import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProgressService } from '../../services/progress.service';
import { ProgressBackupComponent } from './progress-backup.component';

const STORAGE_KEY = 'flash-cards-progress';

describe('ProgressBackupComponent', () => {
  let fixture: ComponentFixture<ProgressBackupComponent>;

  const element = <T extends HTMLElement>(selector: string): T => fixture.nativeElement.querySelector(selector);
  const open = () => {
    fixture = TestBed.createComponent(ProgressBackupComponent);
    fixture.detectChanges();
  };
  const restore = async (text: string) => {
    const file = { text: () => Promise.resolve(text) };
    await fixture.componentInstance.import({ files: [file], value: 'x' } as unknown as HTMLInputElement);
    fixture.detectChanges();
  };

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('should have nothing to back up before any card is studied', () => {
    open();

    expect(element('.studied').textContent).toBe('0 cards studied');
    expect(element<HTMLButtonElement>('.export').disabled).toBe(true);
  });

  it('should remember answers after a reload', () => {
    TestBed.inject(ProgressService).answer('1/1-1/5', true);
    TestBed.resetTestingModule();
    open();

    expect(element('.studied').textContent).toBe('1 card studied');
  });

  it('should restore a backup made in another browser', async () => {
    TestBed.inject(ProgressService).answer('1/1-1/5', true);
    const backup = TestBed.inject(ProgressService).export();
    localStorage.clear();
    TestBed.resetTestingModule();
    open();

    await restore(backup);

    expect(element('.message').textContent).toBe('Restored progress for 1 card.');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)['1/1-1/5'].right).toBe(1);
  });

  it('should say so and change nothing when the file is something else', async () => {
    TestBed.inject(ProgressService).answer('1/1-1/5', true);
    open();

    await restore('{"some":"file"}');

    expect(element('.message').textContent).toBe('That file is not a Flash Cards progress backup.');
    expect(element('.studied').textContent).toBe('1 card studied');
  });

  it('should open with no progress when the saved text is damaged', () => {
    localStorage.setItem(STORAGE_KEY, '{"1/1-1');
    open();

    expect(element('.studied').textContent).toBe('0 cards studied');
  });
});
