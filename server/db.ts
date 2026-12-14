import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { bibleNotes, collections, InsertBibleNote, InsertCollection, InsertUser, users } from "../drizzle/schema";
import { ENV } from './_core/env';
import { ownedEntityId } from "./syncIds";

let _db: ReturnType<typeof drizzle> | null = null;

export function setDbForTesting(database: ReturnType<typeof drizzle> | null) {
  _db = database;
}

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

async function requireDb() {
  const db = await getDb();
  if (!db) throw new Error("La sincronización no está disponible en este momento.");
  return db;
}

export async function listCollectionsForUser(userId: number) {
  const db = await requireDb();
  return db.select().from(collections).where(eq(collections.userId, userId)).orderBy(desc(collections.updatedAt));
}

export async function saveCollectionForUser(userId: number, input: Omit<InsertCollection, "userId" | "createdAt" | "updatedAt">) {
  const db = await requireDb();
  const sameId = await db.select().from(collections).where(eq(collections.id, input.id)).limit(1);
  const safeInput = sameId[0] && sameId[0].userId !== userId ? { ...input, id: ownedEntityId("coleccion", userId, input.id) } : input;
  const existing = await db.select().from(collections).where(eq(collections.id, safeInput.id)).limit(1);
  if (existing[0] && existing[0].userId !== userId) throw new Error("No fue posible asignar una identidad segura a esta colección.");
  if (existing[0]) {
    if (existing[0].clientUpdatedAt > safeInput.clientUpdatedAt) return existing[0];
    await db.update(collections).set({ name: safeInput.name, description: safeInput.description, accent: safeInput.accent, clientUpdatedAt: safeInput.clientUpdatedAt }).where(and(eq(collections.id, safeInput.id), eq(collections.userId, userId)));
  } else {
    await db.insert(collections).values({ ...safeInput, userId });
  }
  return (await db.select().from(collections).where(and(eq(collections.id, safeInput.id), eq(collections.userId, userId))).limit(1))[0];
}

export async function removeCollectionForUser(userId: number, id: string) {
  const db = await requireDb();
  await db.update(bibleNotes).set({ collectionId: null }).where(and(eq(bibleNotes.userId, userId), eq(bibleNotes.collectionId, id)));
  await db.delete(collections).where(and(eq(collections.id, id), eq(collections.userId, userId)));
  return { success: true } as const;
}

export async function listNotesForUser(userId: number) {
  const db = await requireDb();
  return db.select().from(bibleNotes).where(eq(bibleNotes.userId, userId)).orderBy(desc(bibleNotes.updatedAt));
}

export async function saveNoteForUser(userId: number, input: Omit<InsertBibleNote, "userId" | "createdAt" | "updatedAt">) {
  const db = await requireDb();
  const sameId = await db.select().from(bibleNotes).where(eq(bibleNotes.id, input.id)).limit(1);
  const safeInput = sameId[0] && sameId[0].userId !== userId ? { ...input, id: ownedEntityId("nota", userId, input.id) } : input;
  const existing = await db.select().from(bibleNotes).where(eq(bibleNotes.id, safeInput.id)).limit(1);
  if (existing[0] && existing[0].userId !== userId) throw new Error("No fue posible asignar una identidad segura a esta nota.");
  if (safeInput.collectionId) {
    const collection = await db.select({ id: collections.id }).from(collections).where(and(eq(collections.id, safeInput.collectionId), eq(collections.userId, userId))).limit(1);
    if (!collection[0]) throw new Error("La colección seleccionada no está disponible.");
  }
  if (existing[0]) {
    if (existing[0].clientUpdatedAt > safeInput.clientUpdatedAt) return existing[0];
    await db.update(bibleNotes).set({ ...safeInput }).where(and(eq(bibleNotes.id, safeInput.id), eq(bibleNotes.userId, userId)));
  } else {
    await db.insert(bibleNotes).values({ ...safeInput, userId });
  }
  return (await db.select().from(bibleNotes).where(and(eq(bibleNotes.id, safeInput.id), eq(bibleNotes.userId, userId))).limit(1))[0];
}

export async function removeNoteForUser(userId: number, id: string) {
  const db = await requireDb();
  await db.delete(bibleNotes).where(and(eq(bibleNotes.id, id), eq(bibleNotes.userId, userId)));
  return { success: true } as const;
}
