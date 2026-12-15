import type { ArticleInput } from "./articles.js";
import type { ServerInfo } from "./server-info.js";

export function validateArticle(input: ArticleInput): string | null {
  if (!input.title || !input.content) {
    return "Add both a title and article text.";
  }
  if (input.title.length > 120) {
    return "Titles must be 120 characters or fewer.";
  }
  if (input.content.length > 50000) {
    return "Article text must be 50,000 characters or fewer.";
  }
  return null;
}

export function validateServerInfo(info: ServerInfo): string | null {
  if (!info.name || !info.address || !info.version || !info.description) {
    return "Fill in each server information field.";
  }
  if (
    info.name.length > 100 ||
    info.address.length > 200 ||
    info.version.length > 80 ||
    info.description.length > 1000
  ) {
    return "One or more fields exceed their allowed length.";
  }
  return null;
}
