import { Component, inject, signal, OnInit } from '@angular/core';
import { FilterBar } from './features/filter-bar/filter-bar';
import { EventList } from './features/event-list/event-list';
import { EventsService } from './services/events.service';
import { EventFilters, MergedEvent } from './interfaces/event.interface';

@Component({
  selector: 'app-root',
  imports: [FilterBar, EventList],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  private readonly eventsService = inject(EventsService);

  protected readonly events = signal<MergedEvent[]>([]);
  protected readonly sports = signal<string[]>([]);
  protected readonly loading = signal(false);

  ngOnInit() {
    this.loadEvents({});
  }

  onFiltersChanged(filters: EventFilters) {
    this.loadEvents(filters);
  }

  private loadEvents(filters: EventFilters) {
    this.loading.set(true);
    this.eventsService.getEvents(filters).subscribe({
      next: (response) => {
        this.events.set(response.data);
        // Only set sports from the first load (full catalog)
        if (this.sports().length === 0) {
          this.sports.set(response.meta.sports);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }
}
