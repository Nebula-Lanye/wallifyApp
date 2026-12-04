import { describe, expect, it } from "vitest";

import { siteUrl } from "../data/wallpapers";

describe("Wallify account routes", () => {
  it("uses the existing site login and registration pages", () => {
    expect(`${siteUrl}/pages/login.php`).toBe("https://wallify.lkr2312.top/pages/login.php");
    expect(`${siteUrl}/pages/register.php`).toBe("https://wallify.lkr2312.top/pages/register.php");
  });
});

