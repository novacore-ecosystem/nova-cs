import { describe, expect, it } from "vitest";

import {
  decodeMockSession,
  encodeMockSession,
  mockLogin,
} from "@/shared/auth/server/mock-auth.adapter";

describe(
  "mockLogin",
  () => {
    it(
      "accepts a demo account with any password",
      () => {
        expect(mockLogin("lead", "x")?.name).toBeTruthy();
        expect(mockLogin(" LEAD ", "x")).not.toBeNull();
      });

    it(
      "rejects an unknown account or an empty password",
      () => {
        expect(mockLogin("nobody", "x")).toBeNull();
        expect(mockLogin("lead", "")).toBeNull();
      });

    it(
      "gives the viewer fewer permissions than the lead",
      () => {
        const lead = mockLogin("lead", "x")!;
        const viewer = mockLogin("viewer", "x")!;
        expect(viewer.permissions.length).toBeLessThan(lead.permissions.length);
      });
  });

describe(
  "mock session cookie",
  () => {
    it(
      "round trips a user",
      () => {
        const user = mockLogin("agent", "x")!;
        expect(decodeMockSession(encodeMockSession(user))).toEqual(user);
      });

    it(
      "returns null for garbage",
      () => {
        expect(decodeMockSession("not-a-session")).toBeNull();
      });
  });
