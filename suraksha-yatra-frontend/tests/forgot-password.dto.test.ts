import assert from "node:assert/strict";
import { test } from "node:test";
import { getErrors } from "./get-errors";
import { ForgotPasswordDto } from "../lib/dto/forgot-password.dto";

const check = (email: string) => getErrors(ForgotPasswordDto, { email });

test("the email is required and must be valid", async () => {
  assert.equal((await check("")).email, "Email is required");
  assert.equal((await check("sita@example")).email, "Enter a valid email address");
  assert.deepEqual(await check("sita@example.com"), {});
});
