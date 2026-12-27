# src/search/history.js

Stores the latest 1,000 distinct queries as `{ q, n, t }` for text, use count and last use. Repeating a query moves it to the front with a case-insensitive match. Suggestions combine prefix, word-prefix and substring ranks with frequency and recency. Legacy entries with an `id` migrate on read.

`createHistory` accepts a storage adapter and clock. Some opaque origins throw even when reading the `localStorage` property. `browserStorage` catches that failure. Reads then start empty and writes keep the in-memory copy if persistence is unavailable.

Each change replaces the entries array and notifies subscribers. The bound `snapshot` and `subscribe` fields work with `useSyncExternalStore`. A storage event from another tab invalidates the cached snapshot.

Reviewed: d7ffedb8
