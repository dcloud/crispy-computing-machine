import { Component, input, output } from '@angular/core';
import { Toggle } from '../../components/toggle/toggle';
import { SearchInput } from '../../components/search-input/search-input';
import { SportDropdown } from '../../components/sport-dropdown/sport-dropdown';
import { EventFilters } from '../../interfaces/event.interface';

@Component({
  selector: 'app-filter-bar',
  imports: [Toggle, SearchInput, SportDropdown],
  templateUrl: './filter-bar.html',
  styleUrl: './filter-bar.scss',
})
export class FilterBar {
  sports = input.required<string[]>();
  filtersChanged = output<EventFilters>();

  private currentFilters: EventFilters = {};

  onLiveToggle(checked: boolean) {
    this.currentFilters = {
      ...this.currentFilters,
      status: checked ? 'live' : undefined,
    };
    this.filtersChanged.emit(this.currentFilters);
  }

  onTitleSearch(title: string) {
    this.currentFilters = {
      ...this.currentFilters,
      title: title || undefined,
    };
    this.filtersChanged.emit(this.currentFilters);
  }

  onSportSelect(sport: string | null) {
    this.currentFilters = {
      ...this.currentFilters,
      sport: sport ?? undefined,
    };
    this.filtersChanged.emit(this.currentFilters);
  }
}
