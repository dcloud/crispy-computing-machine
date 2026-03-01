import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  EventsResponse,
  EventFilters,
  MergedEvent,
} from '../interfaces/event.interface';

@Injectable({ providedIn: 'root' })
export class EventsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3000';

  getEvents(filters: EventFilters = {}): Observable<EventsResponse> {
    let params = new HttpParams();

    if (filters.status) {
      params = params.set('status', filters.status);
    }
    if (filters.sport) {
      params = params.set('sport', filters.sport);
    }
    if (filters.title) {
      params = params.set('title', filters.title);
    }

    return this.http.get<EventsResponse>(`${this.baseUrl}/events`, { params });
  }

  getEvent(id: string): Observable<MergedEvent> {
    return this.http.get<MergedEvent>(`${this.baseUrl}/events/${id}`);
  }
}
