import assert from "node:assert/strict";
import test from "node:test";
import { createArticleSlug } from "../src/services/articles.js";
import {
  validateArticle,
  validateServerInfo,
} from "../src/services/validation.js";

test("article slugs are readable, normalized, and never empty", () => {
  assert.equal(createArticleSlug("Café guide: First night!"), "cafe-guide-first-night");
  assert.equal(createArticleSlug("!!!"), "article");
});

test("article validation accepts the supported limits and rejects missing text", () => {
  assert.equal(
    validateArticle({ title: "x".repeat(120), content: "x".repeat(50000) }),
    null
  );
  assert.notEqual(validateArticle({ title: "", content: "text" }), null);
  assert.notEqual(
    validateArticle({ title: "x".repeat(121), content: "text" }),
    null
  );
  assert.notEqual(
    validateArticle({ title: "Title", content: "x".repeat(50001) }),
    null
  );
});

test("server info validation requires all fields and enforces field limits", () => {
  const validInfo = {
    name: "Server",
    address: "play.example.net",
    version: "1.21",
    description: "A friendly place to build.",
  };
  assert.equal(validateServerInfo(validInfo), null);
  assert.notEqual(validateServerInfo({ ...validInfo, name: "" }), null);
  assert.notEqual(
    validateServerInfo({ ...validInfo, description: "x".repeat(1001) }),
    null
  );
});
