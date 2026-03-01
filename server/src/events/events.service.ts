import { Injectable, OnModuleInit } from '@nestjs/common';
import { readFile } from 'fs/promises';
import { join } from 'path';
import {
  Event,
  EventStats,
  LiveStats,
  MergedEvent,
} from './interfaces/event.interface.js';

@Injectable()
export class EventsService implements OnModuleInit {
  private events: MergedEvent[] = [];
  private sports: string[] = [];

  async onModuleInit(): Promise<void> {
    const dataDir = join(__dirname, '../../data');

    const [eventsRaw, statsRaw] = await Promise.all([
      readFile(join(dataDir, 'flo-events.json'), 'utf-8'),
      readFile(join(dataDir, 'live-stats.json'), 'utf-8'),
    ]);

    const events: Event[] = JSON.parse(eventsRaw) as Event[];
    const liveStats: LiveStats[] = JSON.parse(statsRaw) as LiveStats[];

    const statsMap = new Map<string, LiveStats>(
      liveStats.map((s) => [s.eventId, s]),
    );

    const sportsSet = new Set<string>();

    this.events = events.map((event) => {
      sportsSet.add(event.sport);
      const raw = event.status === 'live' ? statsMap.get(event.id) : undefined;
      const stats: EventStats | null = raw
        ? {
            viewerCount: raw.viewerCount,
            peakViewerCount: raw.peakViewerCount,
            streamHealth: raw.streamHealth,
            lastUpdated: raw.lastUpdated,
          }
        : null;
      return { ...event, stats };
    });

    this.sports = [...sportsSet].sort();
  }

  getSports(): string[] {
    return this.sports;
  }

  getEvents(): MergedEvent[] {
    return this.events;
  }

  findEvents(query: {
    status?: string;
    sport?: string;
    title?: string;
  }): MergedEvent[] {
    let results = this.events;

    if (query.status) {
      results = results.filter((e) => e.status === query.status);
    }
    // TODO: Consider Fuzzy matching. Would be easyish in a DB
    if (query.sport) {
      const sport = query.sport.toLowerCase();
      results = results.filter((e) => e.sport.toLowerCase() === sport);
    }
    if (query.title) {
      const title = query.title.toLowerCase();
      results = results.filter((e) => e.title.toLowerCase().includes(title));
    }

    return results;
  }

  getEventById(id: string): MergedEvent | undefined {
    return this.events.find((e) => e.id === id);
  }
}
