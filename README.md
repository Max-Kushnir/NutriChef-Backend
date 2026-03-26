# MacroMate Backend

Stateless `Express` + `TypeScript` API for Gemini-powered meal generation.

Repo-wide setup and deployment steps live in the root [README](../README.md). This file covers backend-specific details.

## Local Backend Only

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

The backend loads `.env` or `.env.local` automatically for local development.

## Environment Variables

```bash
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-2.0-flash
PORT=3001
NODE_ENV=development
```

## Endpoints

### `GET /health`

```json
{ "ok": true }
```

### `POST /generate-meals`

Returns `5-8` meal options:

```json
{
  "meals": [
    {
      "id": "m_123",
      "name": "Meal name",
      "description": "Short description",
      "macros": { "calories": 600, "protein": 40, "carbs": 60, "fat": 25 },
      "cost_per_serving": 13.5
    }
  ]
}
```

### `POST /generate-recipe`

Returns ingredient-level estimates plus instructions:

```json
{
  "meal_name": "Meal name",
  "servings": 2,
  "ingredients": [
    {
      "id": "ing_123",
      "name": "Chicken breast",
      "quantity": "12 oz",
      "cost": 6.5,
      "macros": { "calories": 240, "protein": 42, "carbs": 0, "fat": 5 }
    }
  ],
  "total_cost": 14.25,
  "macros": { "calories": 610, "protein": 43, "carbs": 58, "fat": 24 },
  "instructions": ["Prep ingredients", "Cook and serve"]
}
```

### `POST /suggest-substitution`

Returns replacement quantities and recipe-level macro deltas:

```json
{
  "ingredient": "Chicken breast",
  "substitutions": [
    {
      "id": "sub_123",
      "name": "Turkey breast",
      "quantity": "12 oz",
      "macro_diff": { "calories": -20, "protein": 2, "carbs": 0, "fat": -1 },
      "cost_diff": 0.75
    }
  ]
}
```

## Error Format

All errors return JSON:

```json
{
  "error": {
    "code": "BAD_REQUEST",
    "message": "Human-readable message",
    "details": {}
  }
}
```

## Docker

The included `Dockerfile` builds the TypeScript app and runs `npm start` on port `3001`.

```bash
cd backend
docker build -t macromate-api .
docker run -p 3001:3001 --env-file .env macromate-api
```

## Railway

- Root directory: `backend`
- Start command: `npm start`
- Env vars: `GEMINI_API_KEY`, optional `GEMINI_MODEL`
