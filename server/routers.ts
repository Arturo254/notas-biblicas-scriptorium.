import { z } from "zod";
import { COOKIE_NAME } from "../shared/const";
import { lookupSpanishBiblePassage } from "./bibleApi";
import { listCollectionsForUser, listNotesForUser, removeCollectionForUser, removeNoteForUser, saveCollectionForUser, saveNoteForUser } from "./db";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";

const passageReferenceSchema = z.object({
  id: z.string().min(1).max(96),
  book: z.string().min(1).max(120),
  passage: z.string().min(1).max(120),
  note: z.string().max(500),
});

const diagramSchema = z.object({
  id: z.string().min(1).max(96),
  name: z.string().min(1).max(180),
  code: z.string().min(1).max(15000),
  createdAt: z.string().min(1).max(64),
});

export const collectionInputSchema = z.object({
  id: z.string().min(1).max(96),
  name: z.string().min(1).max(120),
  description: z.string().max(1000).nullable().optional(),
  accent: z.enum(["amber", "verdigris", "garnet", "ink"]),
  clientUpdatedAt: z.coerce.date(),
});

export const noteInputSchema = z.object({
  id: z.string().min(1).max(96),
  collectionId: z.string().min(1).max(96).nullable().optional(),
  title: z.string().min(1).max(240),
  content: z.string().max(60000),
  book: z.string().max(120),
  tags: z.array(z.string().min(1).max(50)).max(40),
  diagrams: z.array(diagramSchema).max(50),
  references: z.array(passageReferenceSchema).max(100),
  favorite: z.boolean(),
  pinned: z.boolean(),
  archived: z.boolean(),
  clientUpdatedAt: z.coerce.date(),
});

export const citationLookupInputSchema = z.object({
  book: z.string().min(1).max(120),
  passage: z.string().regex(/^\d+(?::\d+)?(?:[–—-]\d+(?::\d+)?)?$/, "Usa un rango como 12:1–3 o 3."),
});

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  collections: router({
    list: protectedProcedure.query(({ ctx }) => listCollectionsForUser(ctx.user.id)),
    save: protectedProcedure.input(collectionInputSchema).mutation(({ ctx, input }) => saveCollectionForUser(ctx.user.id, { ...input, description: input.description ?? null })),
    remove: protectedProcedure.input(z.object({ id: z.string().min(1).max(96) })).mutation(({ ctx, input }) => removeCollectionForUser(ctx.user.id, input.id)),
  }),
  notes: router({
    list: protectedProcedure.query(({ ctx }) => listNotesForUser(ctx.user.id)),
    save: protectedProcedure.input(noteInputSchema).mutation(({ ctx, input }) => saveNoteForUser(ctx.user.id, {
      ...input,
      collectionId: input.collectionId ?? null,
      favorite: input.favorite ? "true" : "false",
      pinned: input.pinned ? "true" : "false",
      archived: input.archived ? "true" : "false",
    })),
    remove: protectedProcedure.input(z.object({ id: z.string().min(1).max(96) })).mutation(({ ctx, input }) => removeNoteForUser(ctx.user.id, input.id)),
  }),
  citations: router({
    lookup: publicProcedure.input(citationLookupInputSchema).query(({ input }) => lookupSpanishBiblePassage(input.book, input.passage)),
  }),
});

export type AppRouter = typeof appRouter;
