import { loadSessionPreferences, preferencesStorageKey, saveSessionPreferences } from "./preferences";

beforeEach(() => sessionStorage.removeItem(preferencesStorageKey));
afterEach(() => vi.restoreAllMocks());

it("restores valid session preferences and validates each stored field", () => {
  saveSessionPreferences({ theme: "purple", mode: "dark", fontStyle: "clear", size: "large", density: "compact" });
  expect(loadSessionPreferences()).toEqual({ theme: "purple", mode: "dark", fontStyle: "clear", size: "large", density: "compact" });
  sessionStorage.setItem(preferencesStorageKey, JSON.stringify({ theme: "pink", mode: "neon", fontStyle: "missing", size: 20, density: null }));
  expect(loadSessionPreferences()).toEqual({ theme: "pink", mode: "light", fontStyle: "playful", size: "medium", density: "comfortable" });
});

it("falls back safely for malformed or unavailable session storage", () => {
  sessionStorage.setItem(preferencesStorageKey, "not JSON");
  expect(loadSessionPreferences().theme).toBe("primary");
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Blocked"); });
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Blocked"); });
  expect(loadSessionPreferences().mode).toBe("light");
  expect(() => saveSessionPreferences(loadSessionPreferences())).not.toThrow();
});

it("restores only valid custom hex colors", () => {
  sessionStorage.setItem(preferencesStorageKey, JSON.stringify({ customColor: "#AbC" }));
  expect(loadSessionPreferences().customColor).toBe("#aabbcc");
  sessionStorage.setItem(preferencesStorageKey, JSON.stringify({ customColor: "invalid" }));
  expect(loadSessionPreferences().customColor).toBeUndefined();
});

it("validates independent backdrop preferences", () => {
  sessionStorage.setItem(preferencesStorageKey, JSON.stringify({ theme: "pink", customColor: "#ABC", backdropTheme: "green", backdropColor: "#5F4A89" }));
  expect(loadSessionPreferences()).toMatchObject({ theme: "pink", customColor: "#aabbcc", backdropTheme: "green", backdropColor: "#5f4a89" });
  sessionStorage.setItem(preferencesStorageKey, JSON.stringify({ backdropTheme: "missing", backdropColor: "bad input" }));
  expect(loadSessionPreferences().backdropTheme).toBeUndefined();
  expect(loadSessionPreferences().backdropColor).toBeUndefined();
});

it("validates accent presets and custom hex values", () => {
  sessionStorage.setItem(preferencesStorageKey, JSON.stringify({ accentTheme: "pink", accentColor: "#AbC" }));
  expect(loadSessionPreferences()).toMatchObject({ accentTheme: "pink", accentColor: "#aabbcc" });
  sessionStorage.setItem(preferencesStorageKey, JSON.stringify({ accentTheme: "unknown", accentColor: "wrong" }));
  expect(loadSessionPreferences().accentTheme).toBeUndefined();
  expect(loadSessionPreferences().accentColor).toBeUndefined();
});
