import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { vi, beforeEach, afterEach, describe, it, expect } from 'vitest';
import { FilterBar } from './filter-bar';
import { EventFilters } from '../../interfaces/event.interface';

@Component({
  selector: 'app-test-host',
  imports: [FilterBar],
  template: `<app-filter-bar
    [sports]="sports()"
    (filtersChanged)="onFilters($event)"
  />`,
})
class TestHost {
  sports = signal(['Cheerleading', 'Cycling', 'Track & Field', 'Wrestling']);
  emitted: EventFilters[] = [];
  onFilters(filters: EventFilters) {
    this.emitted.push(filters);
  }
}

describe('FilterBar', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;

  beforeEach(async () => {
    vi.useFakeTimers();

    await TestBed.configureTestingModule({
      imports: [TestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders all three filter controls', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('app-toggle')).toBeTruthy();
    expect(el.querySelector('app-sport-dropdown')).toBeTruthy();
    expect(el.querySelector('app-search-input')).toBeTruthy();
  });

  it('emits status: live when toggle is activated', () => {
    const toggle: HTMLButtonElement =
      fixture.nativeElement.querySelector('[role="switch"]');
    toggle.click();
    fixture.detectChanges();

    expect(host.emitted).toHaveLength(1);
    expect(host.emitted[0].status).toBe('live');
  });

  it('emits status: undefined when toggle is deactivated', () => {
    const toggle: HTMLButtonElement =
      fixture.nativeElement.querySelector('[role="switch"]');
    toggle.click();
    fixture.detectChanges();
    toggle.click();
    fixture.detectChanges();

    expect(host.emitted).toHaveLength(2);
    expect(host.emitted[1].status).toBeUndefined();
  });

  it('emits sport when a sport is selected from dropdown', () => {
    const trigger: HTMLButtonElement =
      fixture.nativeElement.querySelector('.dropdown__trigger');
    trigger.click();
    fixture.detectChanges();
    vi.advanceTimersByTime(0); // flush setTimeout
    fixture.detectChanges();

    const options = fixture.nativeElement.querySelectorAll('[role="option"]');
    options[1].click(); // Cycling
    fixture.detectChanges();

    expect(host.emitted).toHaveLength(1);
    expect(host.emitted[0].sport).toBe('Cycling');
  });

  it('emits title after search input debounce', () => {
    const input: HTMLInputElement =
      fixture.nativeElement.querySelector('input[type="search"]');
    input.value = 'championship';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    vi.advanceTimersByTime(300);

    expect(host.emitted).toHaveLength(1);
    expect(host.emitted[0].title).toBe('championship');
  });

  it('accumulates filters from multiple controls', () => {
    // Toggle live
    const toggle: HTMLButtonElement =
      fixture.nativeElement.querySelector('[role="switch"]');
    toggle.click();
    fixture.detectChanges();

    // Select sport
    const trigger: HTMLButtonElement =
      fixture.nativeElement.querySelector('.dropdown__trigger');
    trigger.click();
    fixture.detectChanges();
    vi.advanceTimersByTime(0);
    fixture.detectChanges();
    fixture.nativeElement.querySelectorAll('[role="option"]')[0].click();
    fixture.detectChanges();

    // Type in search
    const input: HTMLInputElement =
      fixture.nativeElement.querySelector('input[type="search"]');
    input.value = 'finals';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    vi.advanceTimersByTime(300);

    const lastEmitted = host.emitted[host.emitted.length - 1];
    expect(lastEmitted.status).toBe('live');
    expect(lastEmitted.sport).toBe('Cheerleading');
    expect(lastEmitted.title).toBe('finals');
  });
});
