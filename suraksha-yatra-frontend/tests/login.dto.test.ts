import assert from "node:assert/strict";
import { test } from "node:test";
import { getErrors } from "./get-errors";
import { LoginDto } from "../lib/dto/login.dto";

const check = (email: string, password: string) => getErrors(LoginDto, { email, password });

test("empty fields are required", async () => {
  assert.deepEqual(await check("", ""), {
    email: "Email is required",
    password: "Password is required",
  });
});

test("an email with the wrong format is rejected", async () => {
  for (const email of ["sita", "sita@", "sita@example", "@example.com"]) {
    const errors = await check(email, "secret123");
    assert.equal(errors.email, "Enter a valid email address", email);
  }
});

test("the password must be 6 to 64 characters", async () => {
  const short = await check("sita@example.com", "12345");
  const long = await check("sita@example.com", "a".repeat(65));
  assert.equal(short.password, "Password must be at least 6 characters");
  assert.equal(long.password, "Password must be at most 64 characters");
});

test("valid values pass at both limits", async () => {
  assert.deepEqual(await check("sita@example.com", "123456"), {});
  assert.deepEqual(await check("sita@example.com", "a".repeat(64)), {});
});
