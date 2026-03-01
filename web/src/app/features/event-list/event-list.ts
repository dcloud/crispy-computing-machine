import { Component, input } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { MergedEvent } from '../../interfaces/event.interface';

@Component({
  selector: 'app-event-list',
  imports: [DatePipe, DecimalPipe],
  templateUrl: './event-list.html',
  styleUrl: './event-list.scss',
})
export class EventList {
  events = input.required<MergedEvent[]>();
  loading = input(false);
}
