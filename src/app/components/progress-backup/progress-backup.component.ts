import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ProgressService } from '../../services/progress.service';

@Component({
  selector: 'app-progress-backup',
  templateUrl: './progress-backup.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './progress-backup.component.scss'
})
export class ProgressBackupComponent {
  private readonly progress = inject(ProgressService);

  readonly studied = computed(() => Object.keys(this.progress.cards()).length);
  readonly message = signal('');

  export(): void {
    const url = URL.createObjectURL(new Blob([this.progress.export()], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'flash-cards-progress.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  async import(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    try {
      const count = this.progress.import(await file.text());
      this.message.set(`Restored progress for ${count} ${count === 1 ? 'card' : 'cards'}.`);
    } catch (error) {
      this.message.set((error as Error).message);
    }
    // Lets the same file be picked again.
    input.value = '';
  }
}
