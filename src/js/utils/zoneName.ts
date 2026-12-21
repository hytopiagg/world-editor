/**
 * zoneName.ts - Normalization for user-entered zone names
 *
 * A zone name is optional: an empty or whitespace-only input means
 * "no name". Callers must distinguish that from `undefined`, which
 * means "leave the current name unchanged" in ZoneManager.updateZone.
 */

/**
 * Normalize a zone name input.
 *
 * Returns the trimmed name, or `undefined` when the input is empty,
 * whitespace-only, `undefined` or `null`.
 */
export const normalizeZoneName = (name: string | undefined | null): string | undefined => {
    const trimmed = (name ?? "").trim();
    return trimmed.length > 0 ? trimmed : undefined;
};
