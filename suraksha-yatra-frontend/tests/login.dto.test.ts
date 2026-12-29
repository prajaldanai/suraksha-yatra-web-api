import "reflect-metadata";
import assert from "node:assert/strict";
import { test } from "node:test";
import { classValidatorResolver } from "@hookform/resolvers/class-validator";
import { LoginDto } from "../lib/dto/login.dto";

// Uses the same resolver as the form, so we test the messages the user sees.
const resolver = classValidatorResolver(LoginDto);

async function getErrors(email: string, password: string) {
  const result = await resolver({ email, password }, undefined, {
    fields: {},
    shouldUseNativeValidation: false,
  });
  const errors = result.errors as Record<string, { message?: string } | undefined>;
  return { email: errors.email?.message, password: errors.password?.message };
}

test("empty fields are required", async () => {
  assert.deepEqual(await getErrors("", ""), {
    email: "Email is required",
    password: "Password is required",
  });
});

test("an email with the wrong format is rejected", async () => {
  for (const email of ["sita", "sita@", "sita@example", "@example.com"]) {
    const errors = await getErrors(email, "secret123");
    assert.equal(errors.email, "Enter a valid email address", email);
  }
});

test("a password with 5 characters is rejected", async () => {
  const errors = await getErrors("sita@example.com", "12345");
  assert.equal(errors.password, "Password must be at least 6 characters");
});

test("a valid email and a 6 character password pass", async () => {
  assert.deepEqual(await getErrors("sita@example.com", "123456"), {
    email: undefined,
    password: undefined,
  });
});
