import { describe, expect, it } from "vitest";
import { isPanelHash, panelAnchor, panelLink } from "./panel-link";

describe("面板深链", () => {
  it("锚点带 panel- 前缀", () => {
    expect(panelAnchor("index")).toBe("panel-index");
  });

  it("链接由 origin + pathname + 锚点拼成", () => {
    expect(panelLink("news", { origin: "http://localhost:3000", pathname: "/" })).toBe(
      "http://localhost:3000/#panel-news",
    );
    expect(panelLink("spot", { origin: "https://example.com", pathname: "/goods" })).toBe(
      "https://example.com/goods#panel-spot",
    );
  });

  it("只匹配自己的锚点", () => {
    expect(isPanelHash("#panel-news", "news")).toBe(true);
    expect(isPanelHash("#panel-newsflash", "news")).toBe(false);
    expect(isPanelHash("", "news")).toBe(false);
  });
});
