import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { EventList } from './event-list';
import { MergedEvent } from '../../interfaces/event.interface';

const MOCK_EVENTS: MergedEvent[] = [
  {
    id: 'evt-0001',
    title: 'NAIA Track & Field Championships',
    sport: 'Track & Field',
    league: 'NAIA',
    status: 'upcoming',
    startTime: '2026-02-21T12:15:00.000Z',
    stats: null,
  },
  {
    id: 'evt-0002',
    title: 'NCAA Wrestling Finals',
    sport: 'Wrestling',
    league: 'NCAA',
    status: 'live',
    startTime: '2026-02-17T20:00:00.000Z',
    stats: {
      viewerCount: 4171,
      peakViewerCount: 4955,
      streamHealth: 'good',
      lastUpdated: '2026-02-17T23:07:47.146Z',
    },
  },
  {
    id: 'evt-0003',
    title: 'Cycling Grand Prix',
    sport: 'Cycling',
    league: 'UCI',
    status: 'completed',
    startTime: '2026-02-16T10:00:00.000Z',
    stats: null,
  },
];

@Component({
  selector: 'app-test-host',
  imports: [EventList],
  template: `<app-event-list [events]="events()" [loading]="loading()" />`,
})
class TestHost {
  events = signal<MergedEvent[]>([]);
  loading = signal(false);
}

describe('EventList', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
  });

  it('shows loading state', () => {
    host.loading.set(true);
    fixture.detectChanges();

    expect(el.querySelector('.event-list__loading')?.textContent).toContain(
      'Loading events...',
    );
    expect(el.querySelector('.event-list')).toBeNull();
  });

  it('shows empty state when no events', () => {
    host.events.set([]);
    fixture.detectChanges();

    expect(el.querySelector('.event-list__empty')?.textContent).toContain(
      'No events match your filters',
    );
  });

  it('renders the correct number of event cards', () => {
    host.events.set(MOCK_EVENTS);
    fixture.detectChanges();

    const cards = el.querySelectorAll('.event-card');
    expect(cards).toHaveLength(3);
  });

  it('displays event title, sport, league, and status', () => {
    host.events.set(MOCK_EVENTS);
    fixture.detectChanges();

    const firstCard = el.querySelector('.event-card')!;
    expect(firstCard.querySelector('.event-card__title')?.textContent).toContain(
      'NAIA Track & Field Championships',
    );
    expect(firstCard.querySelector('.event-card__sport')?.textContent).toContain(
      'Track & Field',
    );
    expect(firstCard.querySelector('.event-card__league')?.textContent).toContain(
      'NAIA',
    );
    expect(firstCard.querySelector('.event-card__status')?.textContent).toContain(
      'upcoming',
    );
  });

  it('applies data-status attribute for styling', () => {
    host.events.set(MOCK_EVENTS);
    fixture.detectChanges();

    const statuses = el.querySelectorAll('.event-card__status');
    expect(statuses[0].getAttribute('data-status')).toBe('upcoming');
    expect(statuses[1].getAttribute('data-status')).toBe('live');
    expect(statuses[2].getAttribute('data-status')).toBe('completed');
  });

  it('adds live modifier class to live event cards', () => {
    host.events.set(MOCK_EVENTS);
    fixture.detectChanges();

    const cards = el.querySelectorAll('.event-card');
    expect(cards[0].classList.contains('event-card--live')).toBe(false);
    expect(cards[1].classList.contains('event-card--live')).toBe(true);
    expect(cards[2].classList.contains('event-card--live')).toBe(false);
  });

  it('shows live stats only for events with stats', () => {
    host.events.set(MOCK_EVENTS);
    fixture.detectChanges();

    const cards = el.querySelectorAll('.event-card');

    // Upcoming event — no stats
    expect(cards[0].querySelector('.event-card__stats')).toBeNull();

    // Live event — has stats
    const statsSection = cards[1].querySelector('.event-card__stats')!;
    expect(statsSection).toBeTruthy();

    const statValues = statsSection.querySelectorAll('.event-card__stat-value');
    expect(statValues[0].textContent).toContain('4,171');
    expect(statValues[1].textContent).toContain('4,955');
    expect(statValues[2].textContent).toContain('good');

    // Completed event — no stats
    expect(cards[2].querySelector('.event-card__stats')).toBeNull();
  });

  it('applies data-health attribute on stream health value', () => {
    host.events.set(MOCK_EVENTS);
    fixture.detectChanges();

    const healthEl = el.querySelector('[data-health]');
    expect(healthEl?.getAttribute('data-health')).toBe('good');
  });

  it('renders a datetime attribute on the time element', () => {
    host.events.set(MOCK_EVENTS);
    fixture.detectChanges();

    const timeEl = el.querySelector('time');
    expect(timeEl?.getAttribute('datetime')).toBe('2026-02-21T12:15:00.000Z');
  });

  it('uses an accessible list element', () => {
    host.events.set(MOCK_EVENTS);
    fixture.detectChanges();

    const list = el.querySelector('ul');
    expect(list?.getAttribute('aria-label')).toBe('Events');
  });

  it('loading and empty states have aria-live for screen readers', () => {
    host.loading.set(true);
    fixture.detectChanges();
    expect(
      el.querySelector('.event-list__loading')?.getAttribute('aria-live'),
    ).toBe('polite');

    host.loading.set(false);
    host.events.set([]);
    fixture.detectChanges();
    expect(
      el.querySelector('.event-list__empty')?.getAttribute('aria-live'),
    ).toBe('polite');
  });
});
