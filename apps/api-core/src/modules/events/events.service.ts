import {
  type CreateEventBody,
  ENDS_AFTER_STARTS_AT_MESSAGE,
  type ListEventsQuery,
  type PaginationMeta,
  type UpdateEventBody,
} from '@eventhub/schemas';
import { Injectable } from '@nestjs/common';
import { AppError } from '../../core/errors/app-error.js';
import { EventsRepository } from './events.repository.js';
import type {
  EventChanges,
  EventDetailRow,
  EventScheduleRow,
  EventSummaryRow,
} from './events.schema.js';

const STARTS_BEFORE_ENDS_AT_MESSAGE =
  'La date de début doit être antérieure à la date de fin.';

function toChanges(body: UpdateEventBody): EventChanges {
  return {
    title: body.title,
    description: body.description,
    startsAt: body.startsAt === undefined ? undefined : new Date(body.startsAt),
    endsAt: body.endsAt == null ? body.endsAt : new Date(body.endsAt),
    locationName: body.location?.name,
    locationAddress: body.location?.address,
    city: body.location?.city,
    imageUrl: body.imageUrl,
    type: body.type,
  };
}

function assertEndsAfterStartsAt(
  current: EventScheduleRow,
  changes: EventChanges,
): void {
  const startsAt = changes.startsAt ?? current.startsAt;
  const endsAt = changes.endsAt === undefined ? current.endsAt : changes.endsAt;
  if (!endsAt || endsAt > startsAt) {
    return;
  }
  throw new AppError(
    'VALIDATION_ERROR',
    changes.endsAt
      ? [{ field: 'endsAt', message: ENDS_AFTER_STARTS_AT_MESSAGE }]
      : [{ field: 'startsAt', message: STARTS_BEFORE_ENDS_AT_MESSAGE }],
  );
}

export interface UpcomingEvents {
  rows: EventSummaryRow[];
  meta: PaginationMeta;
}

@Injectable()
export class EventsService {
  constructor(private readonly repository: EventsRepository) {}

  async listUpcoming({
    page,
    limit,
    user_id: organizerId,
    type,
    city,
    from,
    to,
  }: ListEventsQuery): Promise<UpcomingEvents> {
    const { rows, total } = await this.repository.findUpcoming(
      limit,
      (page - 1) * limit,
      {
        organizerId,
        type,
        city,
        from: from ? new Date(from) : undefined,
        to: to ? new Date(to) : undefined,
      },
    );
    return { rows, meta: { page, limit, total } };
  }

  /** Vrai si l'utilisateur organise des événements publiés à venir : il ne peut pas supprimer son compte. */
  async hasUpcomingPublishedEvents(organizerId: string): Promise<boolean> {
    return (await this.repository.countUpcomingPublished(organizerId)) > 0;
  }

  async getById(id: string): Promise<EventDetailRow> {
    const row = await this.repository.findById(id);
    if (!row) {
      throw new AppError('EVENT_NOT_FOUND');
    }
    return row;
  }

  async create(
    organizerId: string,
    body: CreateEventBody,
  ): Promise<EventDetailRow> {
    const row = await this.repository.insert({
      title: body.title,
      description: body.description,
      startsAt: new Date(body.startsAt),
      endsAt: body.endsAt ? new Date(body.endsAt) : null,
      locationName: body.location.name,
      locationAddress: body.location.address,
      city: body.location.city,
      imageUrl: body.imageUrl ?? null,
      type: body.type,
      status: 'published',
      organizerId,
    });
    if (!row) {
      throw new AppError('INTERNAL_ERROR');
    }
    return row;
  }

  async update(
    userId: string,
    id: string,
    body: UpdateEventBody,
  ): Promise<EventDetailRow> {
    const current = await this.repository.findScheduleById(id);
    if (!current) {
      throw new AppError('EVENT_NOT_FOUND');
    }
    if (current.organizerId !== userId) {
      throw new AppError('FORBIDDEN');
    }
    const changes = toChanges(body);
    assertEndsAfterStartsAt(current, changes);
    const row = await this.repository.update(id, changes);
    if (!row) {
      throw new AppError('EVENT_NOT_FOUND');
    }
    return row;
  }

  async delete(userId: string, id: string): Promise<void> {
    const organizerId = await this.repository.findOrganizerIdByEventId(id);
    if (!organizerId) {
      throw new AppError('EVENT_NOT_FOUND');
    }
    if (organizerId !== userId) {
      throw new AppError('FORBIDDEN');
    }
    await this.repository.deleteById(id);
  }
}
