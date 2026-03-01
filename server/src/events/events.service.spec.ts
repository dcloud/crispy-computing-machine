import { Test, TestingModule } from '@nestjs/testing';
import { EventsService } from './events.service';
import { MergedEvent } from './interfaces/event.interface';

const fixtures: MergedEvent[] = [
  {
    id: 'evt-0001',
    title: 'NAIA Outdoor Track & Field Championships',
    sport: 'Track & Field',
    league: 'NAIA',
    status: 'upcoming',
    startTime: '2026-02-21T12:15:00.000Z',
    stats: null,
  },
  {
    id: 'evt-0002',
    title: 'Big East Wrestling Duals',
    sport: 'Wrestling',
    league: 'Big East',
    status: 'live',
    startTime: '2026-02-17T19:00:00.000Z',
    stats: {
      viewerCount: 3200,
      peakViewerCount: 4100,
      streamHealth: 'good',
      lastUpdated: '2026-02-17T22:00:00.000Z',
    },
  },
  {
    id: 'evt-0003',
    title: 'NCAA Wrestling Championships - Session 2',
    sport: 'Wrestling',
    league: 'NCAA',
    status: 'completed',
    startTime: '2026-02-16T14:00:00.000Z',
    stats: null,
  },
  {
    id: 'evt-0004',
    title: 'USA Cycling Pro Road Race',
    sport: 'Cycling',
    league: 'USA Cycling',
    status: 'live',
    startTime: '2026-02-17T15:00:00.000Z',
    stats: {
      viewerCount: 1500,
      peakViewerCount: 2000,
      streamHealth: 'excellent',
      lastUpdated: '2026-02-17T20:00:00.000Z',
    },
  },
];

describe('EventsService', () => {
  let service: EventsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EventsService],
    }).compile();

    service = module.get<EventsService>(EventsService);

    // Override the file-loaded data with inline fixtures
    (service as any).events = [...fixtures];
    (service as any).sports = [
      ...new Set(fixtures.map((e) => e.sport)),
    ].sort();
  });

  describe('getEvents', () => {
    it('should return all events', () => {
      expect(service.getEvents()).toHaveLength(4);
    });
  });

  describe('findEvents', () => {
    it('should return all events when no filters provided', () => {
      expect(service.findEvents({})).toHaveLength(4);
    });

    it('should filter by status', () => {
      const results = service.findEvents({ status: 'live' });
      expect(results).toHaveLength(2);
      expect(results.every((e) => e.status === 'live')).toBe(true);
    });

    it('should filter by sport (case-insensitive)', () => {
      const results = service.findEvents({ sport: 'wrestling' });
      expect(results).toHaveLength(2);
      expect(results.every((e) => e.sport === 'Wrestling')).toBe(true);
    });

    it('should filter by title (partial, case-insensitive)', () => {
      const results = service.findEvents({ title: 'championships' });
      expect(results).toHaveLength(2);
      expect(results.map((e) => e.id)).toEqual(
        expect.arrayContaining(['evt-0001', 'evt-0003']),
      );
    });

    it('should combine multiple filters', () => {
      const results = service.findEvents({
        status: 'live',
        sport: 'Wrestling',
      });
      expect(results).toHaveLength(1);
      expect(results[0].id).toBe('evt-0002');
    });

    it('should return empty array when nothing matches', () => {
      const results = service.findEvents({ sport: 'Baseball' });
      expect(results).toHaveLength(0);
    });
  });

  describe('getEventById', () => {
    it('should return the correct event', () => {
      const event = service.getEventById('evt-0002');
      expect(event).toBeDefined();
      expect(event!.title).toBe('Big East Wrestling Duals');
    });

    it('should return undefined for unknown ID', () => {
      expect(service.getEventById('evt-9999')).toBeUndefined();
    });
  });

  describe('getSports', () => {
    it('should return sorted deduplicated sports', () => {
      expect(service.getSports()).toEqual([
        'Cycling',
        'Track & Field',
        'Wrestling',
      ]);
    });
  });
});
