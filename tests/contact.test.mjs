import { test } from "node:test";
import assert from "node:assert/strict";
import { validContact } from "../src/assets/contact.js";

test("demo quote accepts phones and emails, including common written formats", () => {
  for (const contact of ["+7 (900) 000-00-00", "8 900 000 00 00", "roman@example.test"]) assert.equal(validContact(contact), true);
  for (const contact of ["по телефону", "+7", "name @example.test", "abc@example", "123"]) assert.equal(validContact(contact), false);
});
