import { Component, input, output, signal } from '@angular/core';
import { LiveSettingsDiff } from './live-settings-diff';
import { TileDefinition } from './tile-definition';

@Component({
  selector: 'app-in-place-edit-toolbar',
  templateUrl: './in-place-edit-toolbar.html',
  styleUrl: './in-place-edit-toolbar.scss',
})
export class InPlaceEditToolbar {
  readonly boardName = input('');
  readonly review = input(false);
  readonly entries = input.required<TileDefinition[]>();
  readonly canUndo = input(false);
  readonly canRedo = input(false);
  readonly dirty = input(false);
  readonly saving = input(false);
  readonly tileCount = input(0);
  readonly status = input('');
  readonly liveDiffs = input<LiveSettingsDiff[]>([]);
  readonly liveDescription = input('');
  readonly hasSavedBaseline = input(false);
  readonly problem = input<'' | 'conflict' | 'error'>('');
  readonly liveOpen = signal(false);

  readonly addTile = output<string>();
  readonly undo = output<void>();
  readonly redo = output<void>();
  readonly restoreAll = output<void>();
  readonly cancel = output<void>();
  readonly save = output<void>();
  readonly loadSaved = output<void>();
  readonly keepDraft = output<void>();
  readonly retrySave = output<void>();

  anyLiveChanged() {
    return this.liveDiffs().some(d => d.changed);
  }
}
