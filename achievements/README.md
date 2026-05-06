# `achievements/`

- `definitions.json` — catalogue de tous les achievements détectables.
- `unlocked.jsonl` — log append-only des achievements déverrouillés (un
  JSON par ligne).

## Format d'une ligne dans `unlocked.jsonl`

```json
{ "id": "tchekhov-accompli", "chapter": 8, "details": "Le briquet doré (planté C2) tiré C8.", "unlocked_at": "2026-05-05T20:00:00Z" }
```

## Ajouter un achievement

Voir [CONTRIBUTING.md](../CONTRIBUTING.md). Si l'achievement nécessite une
nouvelle logique de détection, étendre `.claude/agents/achievement-watcher.md`.
