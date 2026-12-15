import { ObjectId, } from "mongodb";
function collection(db) {
    return db.collection("articles");
}
function isDuplicateKeyError(error) {
    return (typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000);
}
function toArticle(document) {
    return {
        id: document._id.toHexString(),
        title: document.title,
        slug: document.slug,
        content: document.content,
        createdAt: document.createdAt,
        updatedAt: document.updatedAt,
    };
}
export function createArticleSlug(title) {
    return (title
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "article");
}
async function uniqueSlug(db, title, id) {
    const baseSlug = createArticleSlug(title);
    const existing = await collection(db).findOne({ slug: baseSlug, _id: { $ne: id } }, { projection: { _id: 1 } });
    return existing ? `${baseSlug}-${id.toHexString().slice(-8)}` : baseSlug;
}
export async function listArticles(db) {
    const documents = await collection(db)
        .find({})
        .sort({ updatedAt: -1, createdAt: -1 })
        .toArray();
    return documents.map(toArticle);
}
export async function getArticleBySlug(db, slug) {
    const document = await collection(db).findOne({ slug });
    return document ? toArticle(document) : null;
}
export async function getArticleById(db, id) {
    if (!ObjectId.isValid(id)) {
        return null;
    }
    const document = await collection(db).findOne({ _id: new ObjectId(id) });
    return document ? toArticle(document) : null;
}
export async function createArticle(db, input) {
    const id = new ObjectId();
    const now = new Date();
    const document = {
        _id: id,
        title: input.title,
        slug: await uniqueSlug(db, input.title, id),
        content: input.content,
        createdAt: now,
        updatedAt: now,
    };
    try {
        await collection(db).insertOne(document);
    }
    catch (error) {
        if (!isDuplicateKeyError(error)) {
            throw error;
        }
        await collection(db).insertOne({
            ...document,
            slug: `${document.slug}-${id.toHexString()}`,
        });
    }
}
export async function updateArticle(db, id, input) {
    if (!ObjectId.isValid(id)) {
        return false;
    }
    const objectId = new ObjectId(id);
    const slug = await uniqueSlug(db, input.title, objectId);
    const update = {
        $set: { ...input, slug, updatedAt: new Date() },
    };
    let result;
    try {
        result = await collection(db).updateOne({ _id: objectId }, update);
    }
    catch (error) {
        if (!isDuplicateKeyError(error)) {
            throw error;
        }
        result = await collection(db).updateOne({ _id: objectId }, {
            $set: {
                ...input,
                slug: `${slug}-${objectId.toHexString()}`,
                updatedAt: new Date(),
            },
        });
    }
    return result.matchedCount > 0;
}
export async function deleteArticle(db, id) {
    if (!ObjectId.isValid(id)) {
        return false;
    }
    const result = await collection(db).deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount > 0;
}
