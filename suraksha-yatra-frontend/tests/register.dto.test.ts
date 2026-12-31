import assert from "node:assert/strict";
import { test } from "node:test";
import { getErrors } from "./get-errors";
import { RegisterDto } from "../lib/dto/register.dto";

const valid = {
  name: "Sita Thapa",
  email: "sita@example.com",
  password: "secret123",
  confirmPassword: "secret123",
};
const check = (changes: Partial<typeof valid>) =>
  getErrors(RegisterDto, { ...valid, ...changes });

test("valid values pass", async () => {
  assert.deepEqual(await check({}), {});
});

test("empty fields are required", async () => {
  assert.deepEqual(await check({ name: "", email: "", password: "", confirmPassword: "" }), {
    name: "Full name is required",
    email: "Email is required",
    password: "Password is required",
    confirmPassword: "Confirm your password",
  });
});

test("the name must be 2 to 50 characters, not counting outer spaces", async () => {
  assert.equal((await check({ name: "    " })).name, "Full name is required");
  assert.equal((await check({ name: " a " })).name, "Full name must be at least 2 characters");
  assert.equal(
    (await check({ name: "a".repeat(51) })).name,
    "Full name must be at most 50 characters",
  );
});

test("an email with the wrong format is rejected", async () => {
  assert.equal((await check({ email: "sita@" })).email, "Enter a valid email address");
});

test("the password must be 6 to 64 characters", async () => {
  const short = await check({ password: "12345", confirmPassword: "12345" });
  const longText = "a".repeat(65);
  const long = await check({ password: longText, confirmPassword: longText });
  assert.equal(short.password, "Password must be at least 6 characters");
  assert.equal(long.password, "Password must be at most 64 characters");
});

test("the confirmation must match exactly", async () => {
  for (const confirmPassword of ["secret124", "Secret123", "secret123 "]) {
    const errors = await check({ confirmPassword });
    assert.equal(errors.confirmPassword, "Passwords do not match", confirmPassword);
  }
});
