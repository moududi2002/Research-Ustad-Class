// backend/src/fc-batch01/activities/activities.service.ts

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Model } from 'mongoose';
import {
  FC_BATCH01_ACTIVITIES,
  FINER_CHOICES,
  FINER_KEYS,
  findActivityDefinition,
  type ActivityDefinition,
  type FinerChoice,
  type FinerKey,
} from './activities.definition';
import {
  ActivityParticipant,
  ActivityResponse,
  ActivitySession,
  type ActivityParticipantDocument,
  type ActivityResponseDocument,
  type ActivitySessionDocument,
} from './schemas/activity.schemas';
import {
  toPercents,
  type ActivityAdminView,
  type ActivityPublicView,
  type FinerItemView,
} from './activities.views';

export const ACTIVITY_CHANGED = 'fc-batch01.activity.changed';
export interface ActivityChangedEvent {
  slug: string;
}

const QUIZ_ITEM = '_all';
const CARD_ITEM = '_card';
const MATRIX_ITEM = '_matrix';
const KEY_ITEM = '_key';

@Injectable()
export class ActivitiesService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ActivitiesService.name);
  private readonly timers = new Map<string, NodeJS.Timeout>();
  private readonly pending = new Map<string, NodeJS.Timeout>();

  constructor(
    @InjectModel(ActivitySession.name)
    private readonly sessionModel: Model<ActivitySessionDocument>,
    @InjectModel(ActivityResponse.name)
    private readonly responseModel: Model<ActivityResponseDocument>,
    @InjectModel(ActivityParticipant.name)
    private readonly participantModel: Model<ActivityParticipantDocument>,
    private readonly emitter: EventEmitter2,
  ) {}

  async onModuleInit() {
    for (const def of FC_BATCH01_ACTIVITIES) {
      await this.sessionModel.updateOne(
        { slug: def.slug },
        {
          $setOnInsert: {
            slug: def.slug,
            status: 'idle',
            currentIndex: -1,
            durationSec: def.defaultDurationSec,
            revealed: [],
          },
        },
        { upsert: true },
      );
      const s = await this.sessionModel.findOne({ slug: def.slug });
      if (s) this.scheduleClose(s);
    }
    this.logger.log(`Activities ready: ${FC_BATCH01_ACTIVITIES.map((d) => d.slug).join(', ')}`);
  }

  onModuleDestroy() {
    for (const t of [...this.timers.values(), ...this.pending.values()]) clearTimeout(t);
  }

  listSlugs() {
    return FC_BATCH01_ACTIVITIES.map((d) => ({ slug: d.slug, kind: d.kind, title: d.title }));
  }

  /* --------------------------------------------------------------- */
  /* Admin                                                            */
  /* --------------------------------------------------------------- */

  async start(slug: string, durationSec?: number) {
    const { session, def } = await this.load(slug);
    if (durationSec) session.durationSec = durationSec;
    session.status = 'live';
    if (session.currentIndex < 0) session.currentIndex = 0;
    this.openWindow(session);
    await session.save();
    return this.afterChange(session, def);
  }

  /** FINER: next question. Other kinds: ends the activity. */
  async next(slug: string) {
    const { session, def } = await this.load(slug);
    if (session.status !== 'live') throw new ForbiddenException('Start the activity first');
    const count = def.kind === 'finer' ? def.items.length : 1;
    if (session.currentIndex >= count - 1) {
      session.status = 'ended';
      session.windowEndsAt = new Date();
    } else {
      session.currentIndex += 1;
      this.openWindow(session);
    }
    await session.save();
    return this.afterChange(session, def);
  }

  async goto(slug: string, index: number) {
    const { session, def } = await this.load(slug);
    const count = def.kind === 'finer' ? def.items.length : 1;
    if (index >= count) throw new BadRequestException('No such question');
    session.status = 'live';
    session.currentIndex = index;
    this.openWindow(session);
    await session.save();
    return this.afterChange(session, def);
  }

  async setTimer(slug: string, durationSec: number) {
    const { session, def } = await this.load(slug);
    session.durationSec = durationSec;
    if (session.status === 'live') this.openWindow(session);
    await session.save();
    return this.afterChange(session, def);
  }

  async closeWindow(slug: string) {
    const { session, def } = await this.load(slug);
    if (session.status === 'live') session.windowEndsAt = new Date();
    await session.save();
    return this.afterChange(session, def);
  }

  async end(slug: string) {
    const { session, def } = await this.load(slug);
    session.status = 'ended';
    session.windowEndsAt = new Date();
    await session.save();
    return this.afterChange(session, def);
  }

  async reset(slug: string) {
    const { session, def } = await this.load(slug);
    await this.responseModel.deleteMany({ sessionSlug: slug });
    await this.participantModel.deleteMany({ sessionSlug: slug });
    session.status = 'idle';
    session.currentIndex = -1;
    session.windowStartedAt = null;
    session.windowEndsAt = null;
    session.revealed = [];
    await session.save();
    return this.afterChange(session, def);
  }

  /** Reveal (or hide again) the correct answer for one item or all. */
  async reveal(slug: string, opts: { itemId?: string; all?: boolean; revealed?: boolean }) {
    const { session, def } = await this.load(slug);
    if (def.kind === 'goal-card') throw new BadRequestException('Nothing to reveal');
    // gap-matrix: '_key' = model answer; a response id = "evidence verified" badge
    const ids =
      def.kind === 'gap-matrix'
        ? [
            KEY_ITEM,
            ...(
              await this.responseModel.find({ sessionSlug: slug, itemId: MATRIX_ITEM }, { _id: 1 }).lean()
            ).map((r) => String(r._id)),
          ]
        : def.items.map((i) => i.id);
    const show = opts.revealed !== false;

    let target: string[];
    if (opts.all) target = ids;
    else if (opts.itemId && ids.includes(opts.itemId)) target = [opts.itemId];
    else if (!opts.itemId && def.kind === 'finer' && session.currentIndex >= 0) target = [ids[session.currentIndex]];
    else throw new BadRequestException('Unknown item');

    const set = new Set(session.revealed);
    for (const id of target) (show ? set.add(id) : set.delete(id));
    session.revealed = ids.filter((id) => set.has(id));
    await session.save();
    return this.afterChange(session, def);
  }

  async setHidden(slug: string, responseId: string, hidden: boolean) {
    const { session, def } = await this.load(slug);
    const r = await this.responseModel.updateOne(
      { _id: responseId, sessionSlug: slug },
      { $set: { hidden } },
    );
    if (r.matchedCount === 0) throw new NotFoundException('Response not found');
    return this.afterChange(session, def);
  }

  /* --------------------------------------------------------------- */
  /* Students                                                         */
  /* --------------------------------------------------------------- */

  /** Called when a student opens the page — feeds the "Joined" count. */
  async join(slug: string, clientToken: string) {
    await this.load(slug);
    const r = await this.participantModel.updateOne(
      { sessionSlug: slug, clientToken },
      { $setOnInsert: { sessionSlug: slug, clientToken } },
      { upsert: true },
    );
    if ((r as { upsertedCount?: number }).upsertedCount) this.emitChanged(slug);
    return this.publicView(slug, clientToken);
  }

  async respond(
    slug: string,
    dto: { itemId: string; clientToken: string; payload: Record<string, unknown> },
    deviceHash: string,
  ) {
    const { session, def } = await this.load(slug);
    if (session.status !== 'live') throw new ForbiddenException('The activity has not started yet');
    if (!this.isAccepting(session)) throw new ForbiddenException('Time is up');

    const payload = this.validatePayload(def, session, dto.itemId, dto.payload);

    try {
      await this.responseModel.create({
        sessionSlug: slug,
        itemId: dto.itemId,
        clientToken: dto.clientToken,
        deviceHash,
        payload,
      });
    } catch (err: unknown) {
      if ((err as { code?: number })?.code === 11000) {
        throw new ConflictException('You have already submitted this');
      }
      throw err;
    }
    await this.participantModel.updateOne(
      { sessionSlug: slug, clientToken: dto.clientToken },
      { $setOnInsert: { sessionSlug: slug, clientToken: dto.clientToken } },
      { upsert: true },
    );
    this.emitChanged(slug);
    return this.publicView(slug, dto.clientToken);
  }

  private validatePayload(
    def: ActivityDefinition,
    session: ActivitySessionDocument,
    itemId: string,
    raw: Record<string, unknown>,
  ): Record<string, string> {
    const str = (v: unknown) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '');

    if (def.kind === 'quiz') {
      if (itemId !== QUIZ_ITEM) throw new BadRequestException('Unknown item');
      const out: Record<string, string> = {};
      for (const item of def.items) {
        const v = str(raw[item.id]);
        if (!def.options.some((o) => o.id === v)) {
          throw new BadRequestException('Please answer every question');
        }
        out[item.id] = v;
      }
      return out;
    }

    if (def.kind === 'finer') {
      const current = def.items[session.currentIndex];
      if (!current || current.id !== itemId) {
        throw new ForbiddenException('This question is no longer open');
      }
      const out: Record<string, string> = {};
      for (const k of FINER_KEYS) {
        const v = str(raw[k]) as FinerChoice;
        if (!FINER_CHOICES.includes(v)) {
          throw new BadRequestException('Please choose Yes, No or Unsure for every letter');
        }
        out[k] = v;
      }
      return out;
    }

    if (def.kind === 'gap-matrix') {
      if (itemId !== MATRIX_ITEM) throw new BadRequestException('Unknown item');
      const out: Record<string, string> = {};
      const group = str(raw.name);
      if (group.length < 2 || group.length > 40) {
        throw new BadRequestException('Please enter your group name (2–40 characters)');
      }
      out.name = group;
      const paperIds = def.papers.map((p) => p.id);
      for (const f of def.fields) {
        const v = str(raw[f.key]);
        if (v.length < 2) throw new BadRequestException(`Please answer: ${f.label}`);
        if (v.length > f.maxLength) {
          throw new BadRequestException(`Please shorten: ${f.label} (max ${f.maxLength})`);
        }
        out[f.key] = v;
        if (f.evidence) {
          const ev = [...new Set(str(raw[`${f.key}__ev`]).split(',').map((x) => x.trim()))].filter((x) =>
            paperIds.includes(x),
          );
          if (!ev.length) {
            throw new BadRequestException(`“${f.label}” needs evidence — tick the paper(s) that show it`);
          }
          out[`${f.key}__ev`] = paperIds.filter((id) => ev.includes(id)).join(',');
        }
      }
      return out;
    }

    // goal-card
    if (itemId !== CARD_ITEM) throw new BadRequestException('Unknown item');
    const out: Record<string, string> = {};
    const name = str(raw.name);
    if (name.length < 2 || name.length > 40) {
      throw new BadRequestException('Please enter your name (2–40 characters)');
    }
    out.name = name;
    for (const f of def.fields) {
      const v = str(raw[f.key]);
      if (v.length < 2) throw new BadRequestException(`Please answer: ${f.label}`);
      if (v.length > f.maxLength) {
        throw new BadRequestException(`Please shorten: ${f.label} (max ${f.maxLength})`);
      }
      out[f.key] = v;
    }
    return out;
  }

  /* --------------------------------------------------------------- */
  /* Views                                                            */
  /* --------------------------------------------------------------- */

  async publicView(slug: string, clientToken?: string): Promise<ActivityPublicView> {
    const { session, def } = await this.load(slug);
    const { public: pub } = await this.buildViews(session, def);
    if (clientToken) {
      const mine = await this.responseModel.find({ sessionSlug: slug, clientToken }).lean();
      pub.mine = Object.fromEntries(mine.map((m) => [m.itemId, m.payload]));
    }
    return pub;
  }

  async adminView(slug: string): Promise<ActivityAdminView> {
    const { session, def } = await this.load(slug);
    return (await this.buildViews(session, def)).admin;
  }

  private async buildViews(session: ActivitySessionDocument, def: ActivityDefinition) {
    const [responses, participants] = await Promise.all([
      this.responseModel.find({ sessionSlug: session.slug }).sort({ createdAt: 1 }).lean(),
      this.participantModel.find({ sessionSlug: session.slug }).lean(),
    ]);
    const revealed = session.revealed ?? [];

    const base: ActivityPublicView = {
      slug: session.slug,
      kind: def.kind,
      title: def.title,
      status: session.status,
      currentIndex: session.currentIndex,
      accepting: this.isAccepting(session),
      durationSec: session.durationSec,
      windowEndsAt: session.windowEndsAt?.toISOString() ?? null,
      serverNow: new Date().toISOString(),
      revealed,
      stats: { joined: 0, submitted: 0, pending: 0 },
    };
    const admin: ActivityAdminView['admin'] = { participants: participants.length };

    let submitted = 0;

    if (def.kind === 'quiz') {
      const all = responses.filter((r) => r.itemId === QUIZ_ITEM);
      submitted = all.length;
      const quizCounts: Record<string, Record<string, number>> = {};
      base.quiz = {
        options: def.options,
        items: def.items.map((item) => {
          const c: Record<string, number> = {};
          def.options.forEach((o) => (c[o.id] = 0));
          for (const r of all) {
            const v = r.payload?.[item.id];
            if (v && v in c) c[v] += 1;
          }
          quizCounts[item.id] = c;
          const isRevealed = revealed.includes(item.id);
          return {
            id: item.id,
            text: item.text,
            hasResponses: all.length > 0,
            percents: toPercents(def.options.map((o) => o.id), c),
            ...(isRevealed ? { answer: item.answer, why: item.why } : {}),
          };
        }),
      };
      admin.quizCounts = quizCounts;
    } else if (def.kind === 'finer') {
      const opened =
        session.status === 'idle' ? -1 : session.status === 'ended' ? def.items.length - 1 : session.currentIndex;
      const items: FinerItemView[] = def.items.map((item, i) => {
        const mine = responses.filter((r) => r.itemId === item.id);
        const tally = Object.fromEntries(
          FINER_KEYS.map((k) => [k, { yes: 0, no: 0, unsure: 0 }]),
        ) as FinerItemView['tally'];
        for (const r of mine) {
          for (const k of FINER_KEYS) {
            const v = r.payload?.[k] as FinerChoice | undefined;
            if (v && v in tally[k as FinerKey]) tally[k as FinerKey][v] += 1;
          }
        }
        return {
          id: item.id,
          question: item.question,
          opened: i <= opened,
          submitted: mine.length,
          tally,
          ...(revealed.includes(item.id) ? { reveal: { expected: item.expected, verdict: item.verdict } } : {}),
        };
      });
      base.finer = { items };
      submitted = session.currentIndex >= 0 ? items[session.currentIndex]?.submitted ?? 0 : 0;
    } else if (def.kind === 'gap-matrix') {
      const cards = responses
        .filter((r) => r.itemId === MATRIX_ITEM)
        .map((r) => {
          const { name, ...values } = r.payload ?? {};
          const id = String(r._id);
          return {
            id,
            name: name ?? '',
            values,
            createdAt: new Date((r as { createdAt?: Date }).createdAt ?? Date.now()).toISOString(),
            verified: revealed.includes(id),
            hidden: Boolean(r.hidden),
          };
        });
      submitted = cards.length;
      base.gap = {
        papers: def.papers,
        fields: def.fields,
        cards: cards.filter((c) => !c.hidden).map(({ hidden: _h, ...c }) => c),
        ...(revealed.includes(KEY_ITEM) ? { modelAnswer: def.modelAnswer } : {}),
      };
      admin.cards = cards;
    } else {
      const cards = responses
        .filter((r) => r.itemId === CARD_ITEM)
        .map((r) => {
          const { name, ...values } = r.payload ?? {};
          return {
            id: String(r._id),
            name: name ?? '',
            values,
            createdAt: new Date((r as { createdAt?: Date }).createdAt ?? Date.now()).toISOString(),
            hidden: Boolean(r.hidden),
          };
        });
      submitted = cards.length;
      base.goal = {
        fields: def.fields,
        cards: cards.filter((c) => !c.hidden).map(({ hidden: _h, ...c }) => c),
      };
      admin.cards = cards;
    }

    const joined = Math.max(participants.length, submitted);
    base.stats = { joined, submitted, pending: Math.max(0, joined - submitted) };
    return { public: base, admin: { ...base, admin } as ActivityAdminView };
  }

  /* --------------------------------------------------------------- */
  /* Internals                                                        */
  /* --------------------------------------------------------------- */

  private async load(slug: string) {
    const def = findActivityDefinition(slug);
    if (!def) throw new NotFoundException('Activity not found');
    const session = await this.sessionModel.findOne({ slug });
    if (!session) throw new NotFoundException('Activity not found');
    return { session, def };
  }

  private isAccepting(s: ActivitySessionDocument) {
    return s.status === 'live' && !!s.windowEndsAt && s.windowEndsAt.getTime() > Date.now();
  }

  private openWindow(s: ActivitySessionDocument) {
    const now = new Date();
    s.windowStartedAt = now;
    s.windowEndsAt = new Date(now.getTime() + s.durationSec * 1000);
  }

  private async afterChange(session: ActivitySessionDocument, def: ActivityDefinition) {
    this.scheduleClose(session);
    this.emitChanged(session.slug, true);
    return (await this.buildViews(session, def)).admin;
  }

  private scheduleClose(s: ActivitySessionDocument) {
    const old = this.timers.get(s.slug);
    if (old) clearTimeout(old);
    this.timers.delete(s.slug);
    if (s.status !== 'live' || !s.windowEndsAt) return;
    const ms = s.windowEndsAt.getTime() - Date.now();
    if (ms <= 0) return;
    this.timers.set(
      s.slug,
      setTimeout(() => {
        this.timers.delete(s.slug);
        this.emitChanged(s.slug, true);
      }, ms + 50),
    );
  }

  /** Coalesce bursts of answers into ~4 broadcasts per second. */
  private emitChanged(slug: string, immediate = false) {
    const fire = () => {
      this.pending.delete(slug);
      this.emitter.emit(ACTIVITY_CHANGED, { slug } satisfies ActivityChangedEvent);
    };
    if (immediate) {
      const p = this.pending.get(slug);
      if (p) clearTimeout(p);
      fire();
      return;
    }
    if (this.pending.has(slug)) return;
    this.pending.set(slug, setTimeout(fire, 250));
  }
}
