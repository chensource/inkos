import { describe, expect, it } from "vitest";
import {
  STUDIO_ACCESS_TOKEN,
  STUDIO_TOKEN_STORAGE_KEY,
  isStudioAuthenticated,
  isStudioTokenValid,
  readStoredStudioToken,
  resolveExpectedToken,
  signInWithToken,
  signOutStudio,
  type StudioTokenStorage,
} from "./studio-auth";

function memoryStorage(initial: Record<string, string> = {}): StudioTokenStorage & { readonly data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = value;
    },
    removeItem: (key) => {
      delete data[key];
    },
  };
}

describe("resolveExpectedToken", () => {
  it("falls back to the shared default when nothing is configured", () => {
    expect(resolveExpectedToken(undefined)).toBe("inkos");
    expect(resolveExpectedToken(null)).toBe("inkos");
    expect(resolveExpectedToken("   ")).toBe("inkos");
  });

  it("uses the injected token and trims surrounding whitespace", () => {
    expect(resolveExpectedToken("  s3cret ")).toBe("s3cret");
  });
});

describe("token check", () => {
  it("accepts only the expected token", () => {
    expect(STUDIO_ACCESS_TOKEN.length).toBeGreaterThan(0);
    expect(isStudioTokenValid(STUDIO_ACCESS_TOKEN)).toBe(true);
    expect(isStudioTokenValid(` ${STUDIO_ACCESS_TOKEN} `)).toBe(true);
    expect(isStudioTokenValid("wrong")).toBe(false);
    expect(isStudioTokenValid(`${STUDIO_ACCESS_TOKEN}x`)).toBe(false);
  });

  it("rejects empty and missing input", () => {
    expect(isStudioTokenValid("")).toBe(false);
    expect(isStudioTokenValid("   ")).toBe(false);
    expect(isStudioTokenValid(null)).toBe(false);
    expect(isStudioTokenValid(undefined)).toBe(false);
  });
});

describe("sign in and sign out", () => {
  it("stores the trimmed token on success", () => {
    const storage = memoryStorage();
    expect(signInWithToken(`  ${STUDIO_ACCESS_TOKEN}  `, storage)).toBe(true);
    expect(storage.data[STUDIO_TOKEN_STORAGE_KEY]).toBe(STUDIO_ACCESS_TOKEN);
    expect(isStudioAuthenticated(storage)).toBe(true);
  });

  it("keeps storage untouched when the token is wrong", () => {
    const storage = memoryStorage();
    expect(signInWithToken("wrong", storage)).toBe(false);
    expect(storage.data[STUDIO_TOKEN_STORAGE_KEY]).toBeUndefined();
    expect(isStudioAuthenticated(storage)).toBe(false);
  });

  it("clears the stored token on sign out", () => {
    const storage = memoryStorage();
    signInWithToken(STUDIO_ACCESS_TOKEN, storage);
    signOutStudio(storage);
    expect(readStoredStudioToken(storage)).toBeNull();
    expect(isStudioAuthenticated(storage)).toBe(false);
  });

  it("treats storage failures as signed out", () => {
    const broken: StudioTokenStorage = {
      getItem: () => {
        throw new Error("storage disabled");
      },
      setItem: () => {},
      removeItem: () => {},
    };
    expect(readStoredStudioToken(broken)).toBeNull();
    expect(isStudioAuthenticated(broken)).toBe(false);
  });
});
