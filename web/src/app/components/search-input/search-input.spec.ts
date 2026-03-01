import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { vi, beforeEach, afterEach, describe, it, expect } from 'vitest';
import { SearchInput } from './search-input';

@Component({
  selector: 'app-test-host',
  imports: [SearchInput],
  template: `<app-search-input
    [placeholder]="placeholder()"
    [label]="label()"
    (searchChanged)="onSearch($event)"
  />`,
})
class TestHost {
  placeholder = signal('Search events...');
  label = signal('Search events by title');
  emitted: string[] = [];
  onSearch(value: string) {
    this.emitted.push(value);
  }
}

describe('SearchInput', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let input: HTMLInputElement;

  beforeEach(async () => {
    vi.useFakeTimers();

    await TestBed.configureTestingModule({
      imports: [TestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
    input = fixture.nativeElement.querySelector('input[type="search"]');
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders a search input with correct ARIA label', () => {
    expect(input).toBeTruthy();
    expect(input.getAttribute('aria-label')).toBe('Search events by title');
    expect(input.placeholder).toBe('Search events...');
  });

  it('debounces input and emits after 300ms', () => {
    setInputValue('track');
    vi.advanceTimersByTime(100);
    expect(host.emitted).toEqual([]);

    vi.advanceTimersByTime(200); // 300ms total
    expect(host.emitted).toEqual(['track']);
  });

  it('does not emit duplicate consecutive values', () => {
    setInputValue('test');
    vi.advanceTimersByTime(300);
    expect(host.emitted).toEqual(['test']);

    setInputValue('test');
    vi.advanceTimersByTime(300);
    expect(host.emitted).toEqual(['test']); // still just one
  });

  it('emits latest value when typing fast (only final debounced value)', () => {
    setInputValue('w');
    vi.advanceTimersByTime(100);
    setInputValue('wr');
    vi.advanceTimersByTime(100);
    setInputValue('wre');
    vi.advanceTimersByTime(100);
    setInputValue('wres');
    vi.advanceTimersByTime(300);

    expect(host.emitted).toEqual(['wres']);
  });

  it('does not show clear button when empty', () => {
    const clearBtn = fixture.nativeElement.querySelector('.search__clear');
    expect(clearBtn).toBeNull();
  });

  it('shows clear button when there is text and clears on click', () => {
    setInputValue('hello');
    vi.advanceTimersByTime(300);
    fixture.detectChanges();

    const clearBtn: HTMLButtonElement =
      fixture.nativeElement.querySelector('.search__clear');
    expect(clearBtn).toBeTruthy();
    expect(clearBtn.getAttribute('aria-label')).toBe('Clear search');

    clearBtn.click();
    vi.advanceTimersByTime(300);
    fixture.detectChanges();

    expect(host.emitted).toContain('');
    expect(
      fixture.nativeElement.querySelector('.search__clear'),
    ).toBeNull();
  });

  function setInputValue(value: string) {
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }
});
