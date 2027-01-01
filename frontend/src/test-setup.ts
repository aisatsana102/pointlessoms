// Node 24 exposes a storage global without a backing file. Use jsdom's
// origin-scoped browser storage so tests exercise the same API as the app.
Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  value: window.localStorage,
});
