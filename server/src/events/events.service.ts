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

    const events: Event[] = JSON.parse(eventsRaw);
    const liveStats: LiveStats[] = JSON.parse(statsRaw);

    const statsMap = new Map<string, LiveStats>(
      liveStats.map((s) => [s.eventId, s]),
    );

    this.events = events.map((event) => {
      const raw = statsMap.get(event.id);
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

    this.sports = [...new Set(this.events.map((e) => e.sport))].sort();
  }

  getSports(): string[] {
    return this.sports;
  }

  getEvents(): MergedEvent[] {
    return this.events;
  }

  getEventById(id: string): MergedEvent | undefined {
    return this.events.find((e) => e.id === id);
  }
}
