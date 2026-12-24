import { afterEach, describe, expect, it, vi } from "vitest";

import { searchStaff } from "./real-staff.service";

afterEach(() => vi.unstubAllGlobals());

describe("staff search", () => {
  it("asks the account service for colleagues by name", async () => {
    const urls: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      urls.push(url);

      return new Response(
        JSON.stringify({
          success: true,
          data: [{ id: "u1", username: "minh", displayName: "Minh" }],
        }),
        { status: 200 });
    });

    const result = await searchStaff(" Mi ");

    expect(urls[0]).toBe("/api/accounts/users/suggestions?keyword=Mi&limit=10");
    expect(result[0]?.displayName).toBe("Minh");
  });
});
