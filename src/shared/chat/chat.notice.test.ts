import { describe, expect, it } from "vitest";

import { parseNotice } from "./chat.notice";

describe("parseNotice", () => {
  it("reads a channel failure with its reason and channel", () => {
    expect(parseNotice("channel.delivery-failed.outside-window:Zalo")).toEqual({
      key: "deliveryOutsideWindow",
      channel: "Zalo",
    });
  });

  it("reads a notice whose subject is a user id without exposing it", () => {
    expect(parseNotice("agent.joined:9f1c")).toEqual({
      key: "agentJoined",
      channel: "",
    });
  });

  it("reads the follow notices of a channel", () => {
    expect(parseNotice("contact.unfollowed:Zalo")).toEqual({
      key: "contactUnfollowed",
      channel: "Zalo",
    });
  });

  it("leaves plain text alone", () => {
    expect(parseNotice("Customer left the page")).toBeNull();
  });
});
