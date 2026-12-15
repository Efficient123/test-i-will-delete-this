import {
  ObjectId,
  type Db,
  type UpdateResult,
  type WithId,
} from "mongodb";

export interface ArticleInput {
  title: string;
  content: string;
}

export interface WikiArticle extends ArticleInput {
  id: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ArticleDocument extends ArticleInput {
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

function collection(db: Db) {
  return db.collection<ArticleDocument>("articles");
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function toArticle(document: WithId<ArticleDocument>): WikiArticle {
  return {
    id: document._id.toHexString(),
    title: document.title,
    slug: document.slug,
    content: document.content,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  };
}

export function createArticleSlug(title: string): string {
  return (
    title
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "article"
  );
}

async function uniqueSlug(
  db: Db,
  title: string,
  id: ObjectId
): Promise<string> {
  const baseSlug = createArticleSlug(title);
  const existing = await collection(db).findOne(
    { slug: baseSlug, _id: { $ne: id } },
    { projection: { _id: 1 } }
  );

  return existing ? `${baseSlug}-${id.toHexString().slice(-8)}` : baseSlug;
}

export async function listArticles(db: Db): Promise<WikiArticle[]> {
  const documents = await collection(db)
    .find({})
    .sort({ updatedAt: -1, createdAt: -1 })
    .toArray();
  return documents.map(toArticle);
}

export async function getArticleBySlug(
  db: Db,
  slug: string
): Promise<WikiArticle | null> {
  const document = await collection(db).findOne({ slug });
  return document ? toArticle(document) : null;
}

export async function getArticleById(
  db: Db,
  id: string
): Promise<WikiArticle | null> {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  const document = await collection(db).findOne({ _id: new ObjectId(id) });
  return document ? toArticle(document) : null;
}

export async function createArticle(
  db: Db,
  input: ArticleInput
): Promise<void> {
  const id = new ObjectId();
  const now = new Date();
  const document: WithId<ArticleDocument> = {
    _id: id,
    title: input.title,
    slug: await uniqueSlug(db, input.title, id),
    content: input.content,
    createdAt: now,
    updatedAt: now,
  };

  try {
    await collection(db).insertOne(document);
  } catch (error) {
    if (!isDuplicateKeyError(error)) {
      throw error;
    }

    await collection(db).insertOne({
      ...document,
      slug: `${document.slug}-${id.toHexString()}`,
    });
  }
}

export async function updateArticle(
  db: Db,
  id: string,
  input: ArticleInput
): Promise<boolean> {
  if (!ObjectId.isValid(id)) {
    return false;
  }

  const objectId = new ObjectId(id);
  const slug = await uniqueSlug(db, input.title, objectId);
  const update = {
    $set: { ...input, slug, updatedAt: new Date() },
  };
  let result: UpdateResult;

  try {
    result = await collection(db).updateOne({ _id: objectId }, update);
  } catch (error) {
    if (!isDuplicateKeyError(error)) {
      throw error;
    }

    result = await collection(db).updateOne(
      { _id: objectId },
      {
        $set: {
          ...input,
          slug: `${slug}-${objectId.toHexString()}`,
          updatedAt: new Date(),
        },
      }
    );
  }

  return result.matchedCount > 0;
}

export async function deleteArticle(db: Db, id: string): Promise<boolean> {
  if (!ObjectId.isValid(id)) {
    return false;
  }

  const result = await collection(db).deleteOne({ _id: new ObjectId(id) });
  return result.deletedCount > 0;
}
