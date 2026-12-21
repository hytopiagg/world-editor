import { normalizeZoneName } from "./zoneName";

describe("normalizeZoneName", () => {
    it("keeps and trims a real name", () => {
        expect(normalizeZoneName("  North Gate  ")).toBe("North Gate");
    });

    // Regression: clearing the Custom Name field must unset the name.
    // The save handler used to turn "" into undefined, which
    // ZoneManager.updateZone interprets as "leave the current name unchanged".
    it("returns undefined for an empty string so the name can be cleared", () => {
        expect(normalizeZoneName("")).toBeUndefined();
    });

    it("returns undefined for whitespace-only input", () => {
        expect(normalizeZoneName("   ")).toBeUndefined();
    });

    it("returns undefined for missing input", () => {
        expect(normalizeZoneName(undefined)).toBeUndefined();
        expect(normalizeZoneName(null)).toBeUndefined();
    });
});
