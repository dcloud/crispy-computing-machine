export interface EventStats {
  viewerCount: number;
  peakViewerCount: number;
  streamHealth: 'excellent' | 'good' | 'fair' | 'poor';
  lastUpdated: string;
}

export interface MergedEvent {
  id: string;
  title: string;
  sport: string;
  league: string;
  status: 'upcoming' | 'live' | 'completed';
  startTime: string;
  stats: EventStats | null;
}

export interface EventsResponse {
  data: MergedEvent[];
  meta: {
    sports: string[];
  };
}

export interface EventFilters {
  status?: 'upcoming' | 'live' | 'completed';
  sport?: string;
  title?: string;
}
