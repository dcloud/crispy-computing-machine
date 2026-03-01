import {
  Component,
  ElementRef,
  HostListener,
  computed,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

@Component({
  selector: 'app-sport-dropdown',
  templateUrl: './sport-dropdown.html',
  styleUrl: './sport-dropdown.scss',
})
export class SportDropdown {
  options = input.required<string[]>();
  placeholder = input('Select a sport');
  selected = output<string | null>();

  protected readonly isOpen = signal(false);
  protected readonly search = signal('');
  protected readonly selectedValue = signal<string | null>(null);
  protected readonly activeIndex = signal(-1);

  private readonly searchInput =
    viewChild<ElementRef<HTMLInputElement>>('searchInput');

  protected readonly filteredOptions = computed(() => {
    const term = this.search().toLowerCase();
    if (!term) return this.options();
    return this.options().filter((o) => o.toLowerCase().includes(term));
  });

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const el = event.target as HTMLElement;
    if (!el.closest('app-sport-dropdown')) {
      this.close();
    }
  }

  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: KeyboardEvent) {
    if (!this.isOpen()) return;

    switch (event.key) {
      case 'Escape':
        this.close();
        event.preventDefault();
        break;
    }
  }

  toggleOpen() {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  open() {
    this.isOpen.set(true);
    this.search.set('');
    this.activeIndex.set(-1);
    // Focus the search input after the panel renders
    setTimeout(() => this.searchInput()?.nativeElement.focus());
  }

  close() {
    this.isOpen.set(false);
    this.search.set('');
    this.activeIndex.set(-1);
  }

  selectOption(option: string) {
    if (this.selectedValue() === option) {
      this.selectedValue.set(null);
      this.selected.emit(null);
    } else {
      this.selectedValue.set(option);
      this.selected.emit(option);
    }
    this.close();
  }

  onSearchInput(event: Event) {
    this.search.set((event.target as HTMLInputElement).value);
    this.activeIndex.set(-1);
  }

  onSearchKeydown(event: KeyboardEvent) {
    const opts = this.filteredOptions();

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.activeIndex.update((i) => Math.min(i + 1, opts.length - 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.activeIndex.update((i) => Math.max(i - 1, 0));
        break;
      case 'Enter':
        event.preventDefault();
        if (this.activeIndex() >= 0 && this.activeIndex() < opts.length) {
          this.selectOption(opts[this.activeIndex()]);
        }
        break;
    }
  }

  protected trackByOption(_index: number, option: string) {
    return option;
  }
}
