import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { vi, beforeEach, afterEach, describe, it, expect } from 'vitest';
import { SportDropdown } from './sport-dropdown';

@Component({
  selector: 'app-test-host',
  imports: [SportDropdown],
  template: `<app-sport-dropdown
    [options]="options()"
    [placeholder]="placeholder()"
    (selected)="onSelected($event)"
  />`,
})
class TestHost {
  options = signal(['Cheerleading', 'Cycling', 'Track & Field', 'Wrestling']);
  placeholder = signal('Select a sport');
  emitted: (string | null)[] = [];
  onSelected(value: string | null) {
    this.emitted.push(value);
  }
}

describe('SportDropdown', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let trigger: HTMLButtonElement;

  beforeEach(async () => {
    vi.useFakeTimers();

    await TestBed.configureTestingModule({
      imports: [TestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
    trigger = fixture.nativeElement.querySelector('.dropdown__trigger');
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function openDropdown() {
    trigger.click();
    fixture.detectChanges();
    vi.advanceTimersByTime(0); // flush setTimeout for focus
    fixture.detectChanges();
  }

  function getPanel(): HTMLElement | null {
    return fixture.nativeElement.querySelector('.dropdown__panel');
  }

  function getOptions(): HTMLElement[] {
    return Array.from(
      fixture.nativeElement.querySelectorAll('[role="option"]'),
    );
  }

  function getSearchInput(): HTMLInputElement | null {
    return fixture.nativeElement.querySelector('.dropdown__search-input');
  }

  describe('trigger button', () => {
    it('has correct ARIA attributes when closed', () => {
      expect(trigger.getAttribute('aria-haspopup')).toBe('listbox');
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
    });

    it('shows placeholder text when nothing selected', () => {
      expect(trigger.textContent).toContain('Select a sport');
    });
  });

  describe('opening and closing', () => {
    it('opens on trigger click and shows all options', () => {
      openDropdown();

      expect(trigger.getAttribute('aria-expanded')).toBe('true');
      expect(getPanel()).toBeTruthy();
      expect(getOptions()).toHaveLength(4);
    });

    it('closes on second trigger click', () => {
      openDropdown();
      trigger.click();
      fixture.detectChanges();

      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      expect(getPanel()).toBeNull();
    });

    it('closes on Escape key', () => {
      openDropdown();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      fixture.detectChanges();

      expect(getPanel()).toBeNull();
    });
  });

  describe('option selection', () => {
    it('selects an option on click and closes', () => {
      openDropdown();

      getOptions()[1].click(); // Cycling
      fixture.detectChanges();

      expect(host.emitted).toEqual(['Cycling']);
      expect(getPanel()).toBeNull();
      expect(trigger.textContent).toContain('Cycling');
    });

    it('deselects when clicking the already-selected option', () => {
      openDropdown();
      getOptions()[2].click(); // Track & Field
      fixture.detectChanges();

      openDropdown();
      getOptions()[2].click(); // same option
      fixture.detectChanges();

      expect(host.emitted).toEqual(['Track & Field', null]);
      expect(trigger.textContent).toContain('Select a sport');
    });

    it('marks the selected option with aria-selected', () => {
      openDropdown();
      getOptions()[0].click(); // Cheerleading
      fixture.detectChanges();

      openDropdown();

      const opts = getOptions();
      expect(opts[0].getAttribute('aria-selected')).toBe('true');
      expect(opts[1].getAttribute('aria-selected')).toBe('false');
    });
  });

  describe('internal search filtering', () => {
    it('filters the visible options list', () => {
      openDropdown();

      const searchInput = getSearchInput()!;
      searchInput.value = 'cy';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      const opts = getOptions();
      expect(opts).toHaveLength(1);
      expect(opts[0].textContent).toContain('Cycling');
    });

    it('shows empty message when no options match', () => {
      openDropdown();

      const searchInput = getSearchInput()!;
      searchInput.value = 'zzz';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(getOptions()).toHaveLength(0);
      expect(
        fixture.nativeElement.querySelector('.dropdown__empty')?.textContent,
      ).toContain('No sports found');
    });

    it('search is case-insensitive', () => {
      openDropdown();

      const searchInput = getSearchInput()!;
      searchInput.value = 'WRESTLING';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(getOptions()).toHaveLength(1);
      expect(getOptions()[0].textContent).toContain('Wrestling');
    });
  });

  describe('keyboard navigation', () => {
    it('ArrowDown moves active index through options', () => {
      openDropdown();

      const searchInput = getSearchInput()!;
      searchInput.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
      fixture.detectChanges();

      expect(getOptions()[0].classList.contains('dropdown__option--active')).toBe(true);

      searchInput.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
      fixture.detectChanges();

      expect(getOptions()[1].classList.contains('dropdown__option--active')).toBe(true);
      expect(getOptions()[0].classList.contains('dropdown__option--active')).toBe(false);
    });

    it('ArrowUp moves active index up', () => {
      openDropdown();

      const searchInput = getSearchInput()!;
      searchInput.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
      searchInput.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
      fixture.detectChanges();

      searchInput.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }),
      );
      fixture.detectChanges();

      expect(getOptions()[0].classList.contains('dropdown__option--active')).toBe(true);
    });

    it('Enter selects the active option', () => {
      openDropdown();

      const searchInput = getSearchInput()!;
      searchInput.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
      searchInput.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
      searchInput.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      );
      fixture.detectChanges();

      expect(host.emitted).toEqual(['Cycling']);
      expect(getPanel()).toBeNull();
    });

    it('ArrowDown does not go past the last option', () => {
      openDropdown();

      const searchInput = getSearchInput()!;
      for (let i = 0; i < 10; i++) {
        searchInput.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
        );
      }
      fixture.detectChanges();

      const opts = getOptions();
      expect(opts[opts.length - 1].classList.contains('dropdown__option--active')).toBe(true);
    });
  });
});
