import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Query,
} from '@nestjs/common';
import { EventsService } from './events.service.js';
import { EventQueryDto } from './dto/event-query.dto.js';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  getEvents(@Query() query: EventQueryDto) {
    return {
      data: this.eventsService.findEvents(query),
      meta: { sports: this.eventsService.getSports() },
    };
  }

  @Get(':id')
  getEventById(@Param('id') id: string) {
    const event = this.eventsService.getEventById(id);
    if (!event) {
      throw new NotFoundException('Event not found');
    }
    return event;
  }
}
