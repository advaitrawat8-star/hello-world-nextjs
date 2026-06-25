# Crema API

A small, **dependency‑free** Node backend (pure `http`, no Express install
needed) for the Crema espresso app. It mirrors the on‑device Dial‑In Coach so
the server is the source of truth for Pro cloud sync, and persists to a JSON
file.

## Run

```bash
cd server
npm start          # http://localhost:4000   (PORT env to change)
```

## Endpoints

| Method | Path | Body | Purpose |
|--------|------|------|---------|
| GET | `/api/health` | — | liveness + version |
| POST | `/api/coach` | `{doseIn,yieldOut,timeSec,targetRatio,taste}` | run the coach, returns score + adjustments |
| GET | `/api/beans` | — | list beans |
| POST | `/api/beans` | bean | create a bean |
| GET | `/api/shots` | — | list shots (scored) |
| POST | `/api/shots` | shot | log a shot (server scores it) |
| DELETE | `/api/shots/:id` | — | delete a shot |
| GET | `/api/stats` | — | aggregate stats |
| POST | `/api/sync` | `{beans,shots}` | replace all (cloud sync from app) |

### Example

```bash
curl -X POST localhost:4000/api/coach -H 'Content-Type: application/json' \
  -d '{"doseIn":18,"yieldOut":30,"timeSec":19,"targetRatio":2,"taste":"sour"}'
# -> { score: 38, flow: "fast", primary: { title: "Grind finer for sourness", ... } }
```

Data is written to `server/data/db.json` (git‑ignored).
