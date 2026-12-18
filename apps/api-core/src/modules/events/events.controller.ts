import {
  type CreateEventBody,
  createEventBodySchema,
  createEventResponseSchema,
  type EventIdParams,
  eventIdParamsSchema,
  eventSchema,
  eventsListResponseSchema,
  type ListEventsQuery,
  listEventsQuerySchema,
  type UpdateEventBody,
  updateEventBodySchema,
  updateEventResponseSchema,
} from '@eventhub/schemas';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ApiEndpoint } from '../../core/openapi/api-endpoint.js';
import {
  type AuthenticatedUser,
  CurrentUser,
  Public,
} from '../../core/security/index.js';
import { toEvent, toEventSummary } from './event.dto.js';
import { EventsService } from './events.service.js';

@ApiTags('Events')
@Controller('events')
export class EventsController {
  constructor(private readonly events: EventsService) {}

  @Public()
  @ApiEndpoint('Lister les événements', {
    description:
      'Renvoie les événements à venir, triés par date de début. Les filtres se cumulent : type exact, ville qui contient le texte sans tenir compte de la casse, et date de début dans l’intervalle [from, to[.',
    response: eventsListResponseSchema,
    errors: ['VALIDATION_ERROR'],
  })
  @Get()
  async list(@Query({ schema: listEventsQuerySchema }) query: ListEventsQuery) {
    const { rows, meta } = await this.events.listUpcoming(query);
    return { data: rows.map(toEventSummary), meta };
  }

  @Public()
  @ApiEndpoint('Consulter un événement', {
    response: eventSchema,
    errors: ['VALIDATION_ERROR', 'EVENT_NOT_FOUND'],
  })
  @Get(':id')
  async getById(@Param({ schema: eventIdParamsSchema }) { id }: EventIdParams) {
    return toEvent(await this.events.getById(id));
  }

  @ApiEndpoint('Créer un événement', {
    description:
      'L’organisateur est l’utilisateur connecté. L’événement est publié dès sa création. La date de début doit être dans le futur et la date de fin, si elle est donnée, après la date de début.',
    response: createEventResponseSchema,
    errors: ['VALIDATION_ERROR'],
  })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @CurrentUser() { userId }: AuthenticatedUser,
    @Body({ schema: createEventBodySchema }) body: CreateEventBody,
  ) {
    return toEvent(await this.events.create(userId, body));
  }

  @ApiEndpoint('Modifier un événement', {
    description:
      'Seul l’organisateur de l’événement peut le modifier. Seuls les champs envoyés sont modifiés, et le lieu se remplace en entier. Une nouvelle date de début doit être dans le futur, et la date de fin doit rester après la date de début.',
    response: updateEventResponseSchema,
    errors: ['VALIDATION_ERROR', 'FORBIDDEN', 'EVENT_NOT_FOUND'],
  })
  @Patch(':id')
  async update(
    @CurrentUser() { userId }: AuthenticatedUser,
    @Param({ schema: eventIdParamsSchema }) { id }: EventIdParams,
    @Body({ schema: updateEventBodySchema }) body: UpdateEventBody,
  ) {
    return toEvent(await this.events.update(userId, id, body));
  }

  @ApiEndpoint('Supprimer un événement', {
    description: 'Seul l’organisateur de l’événement peut le supprimer.',
    errors: ['VALIDATION_ERROR', 'FORBIDDEN', 'EVENT_NOT_FOUND'],
  })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @CurrentUser() { userId }: AuthenticatedUser,
    @Param({ schema: eventIdParamsSchema }) { id }: EventIdParams,
  ): Promise<void> {
    await this.events.delete(userId, id);
  }
}
