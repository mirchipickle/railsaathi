import { describe, expect, it } from "vitest";
import { LANDING_COPY } from "@/lib/landingContent";

describe("Landing page bilingual copy", () => {
  it("provides complete English copy with Start Chat CTA and non-official disclosure", () => {
    const en = LANDING_COPY.en;
    expect(en.hero.headlineLine1).toBe("Less uncertainty.");
    expect(en.hero.headlineLine2).toBe("Better travel decisions.");
    expect(en.hero.primaryCta).toBe("Start Chat");
    expect(en.hero.disclaimer).toContain("not an official WhatsApp or IRCTC service");
    expect(en.benefitsSection.items).toHaveLength(3);
    expect(en.testingSection.commands).toHaveLength(4);
    expect(en.roadmapSection.groups).toHaveLength(2);
  });

  it("provides complete Hindi copy with matching section structure", () => {
    const en = LANDING_COPY.en;
    const hi = LANDING_COPY.hi;
    expect(hi.hero.headlineLine1.length).toBeGreaterThan(0);
    expect(hi.hero.headlineLine2.length).toBeGreaterThan(0);
    expect(hi.hero.primaryCta.length).toBeGreaterThan(0);
    expect(hi.benefitsSection.items).toHaveLength(en.benefitsSection.items.length);
    expect(hi.testingSection.commands).toHaveLength(en.testingSection.commands.length);
    expect(hi.roadmapSection.groups).toHaveLength(en.roadmapSection.groups.length);
  });
});
