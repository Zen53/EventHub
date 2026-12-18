import { Injectable } from '@nestjs/common';
import { and, asc, eq, gt, gte, ilike, lt, sql } from 'drizzle-orm';
import { type Database, InjectDatabase } from '../../core/database/index.js';
import { users } from '../users/users.schema.js';
import {
  type EventChanges,
  type EventDetailRow,
  type EventScheduleRow,
  type EventSummaryRow,
  type EventType,
  events,
  type NewEventRow,
} from './events.schema.js';

export interface EventsPage {
  rows: EventSummaryRow[];
  total: number;
}

export interface EventsFilters {
  organizerId?: string;
  type?: EventType;
  city?: string;
  from?: Date;
  to?: Date;
}

const escapeLike = (value: string) => value.replace(/[\\%_]/g, '\\$&');

const summaryColumns = {
  id: events.id,
  title: events.title,
  startsAt: events.startsAt,
  city: events.city,
  imageUrl: events.imageUrl,
  type: events.type,
  status: events.status,
};

const organizerColumns = {
  id: users.id,
  firstName: users.firstName,
  lastName: users.lastName,
};

const detailColumns = {
  id: events.id,
  title: events.title,
  description: events.description,
  startsAt: events.startsAt,
  endsAt: events.endsAt,
  locationName: events.locationName,
  locationAddress: events.locationAddress,
  city: events.city,
  imageUrl: events.imageUrl,
  type: events.type,
  status: events.status,
  createdAt: events.createdAt,
  updatedAt: events.updatedAt,
  organizer: organizerColumns,
};

@Injectable()
export class EventsRepository {
  constructor(@InjectDatabase() private readonly db: Database) {}

  async findUpcoming(
    limit: number,
    offset: number,
    { organizerId, type, city, from, to }: EventsFilters = {},
  ): Promise<EventsPage> {
    const upcoming = and(
      gt(events.startsAt, sql`now()`),
      organizerId ? eq(events.organizerId, organizerId) : undefined,
      type ? eq(events.type, type) : undefined,
      city ? ilike(events.city, `%${escapeLike(city)}%`) : undefined,
      from ? gte(events.startsAt, from) : undefined,
      to ? lt(events.startsAt, to) : undefined,
    );
    const [rows, total] = await Promise.all([
      this.db
        .select(summaryColumns)
        .from(events)
        .where(upcoming)
        .orderBy(asc(events.startsAt), asc(events.id))
        .limit(limit)
        .offset(offset),
      this.db.$count(events, upcoming),
    ]);
    return { rows, total };
  }

  /** Nombre d'événements publiés et à venir de l'organisateur. */
  countUpcomingPublished(organizerId: string): Promise<number> {
    return this.db.$count(
      events,
      and(
        eq(events.organizerId, organizerId),
        eq(events.status, 'published'),
        gt(events.startsAt, sql`now()`),
      ),
    );
  }

  async findById(id: string): Promise<EventDetailRow | null> {
    const [row] = await this.db
      .select(detailColumns)
      .from(events)
      .innerJoin(users, eq(events.organizerId, users.id))
      .where(eq(events.id, id))
      .limit(1);
    return row ?? null;
  }

  async findOrganizerIdByEventId(eventId: string): Promise<string | null> {
    const [row] = await this.db
      .select({ organizerId: events.organizerId })
      .from(events)
      .where(eq(events.id, eventId))
      .limit(1);
    return row?.organizerId ?? null;
  }

  async findScheduleById(id: string): Promise<EventScheduleRow | null> {
    const [row] = await this.db
      .select({
        organizerId: events.organizerId,
        startsAt: events.startsAt,
        endsAt: events.endsAt,
      })
      .from(events)
      .where(eq(events.id, id))
      .limit(1);
    return row ?? null;
  }

  async update(
    id: string,
    changes: EventChanges,
  ): Promise<EventDetailRow | null> {
    const [updated] = await this.db
      .update(events)
      .set(changes)
      .where(eq(events.id, id))
      .returning({ id: events.id });
    return updated ? this.findById(updated.id) : null;
  }

  async deleteById(id: string): Promise<void> {
    await this.db.delete(events).where(eq(events.id, id));
  }

  async insert(values: NewEventRow): Promise<EventDetailRow | null> {
    const [inserted] = await this.db
      .insert(events)
      .values(values)
      .returning({ id: events.id });
    return inserted ? this.findById(inserted.id) : null;
  }
}
