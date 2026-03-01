export interface Event {
  id: string;
  title: string;
  sport: string;
  league: string;
  status: 'upcoming' | 'live' | 'completed';
  startTime: string;
}

export interface LiveStats {
  eventId: string;
  viewerCount: number;
  peakViewerCount: number;
  streamHealth: 'excellent' | 'good' | 'fair' | 'poor';
  lastUpdated: string;
}

export interface EventStats {
  viewerCount: number;
  peakViewerCount: number;
  streamHealth: 'excellent' | 'good' | 'fair' | 'poor';
  lastUpdated: string;
}

export interface MergedEvent extends Event {
  stats: EventStats | null;
}
