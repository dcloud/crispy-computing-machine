import { Controller, Get } from '@nestjs/common';
import { EventsService } from './events.service.js';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  getEvents() {
    return {
      data: this.eventsService.getEvents(),
      meta: { sports: this.eventsService.getSports() },
    };
  }
}
