# API Contract

## POST /api/solutions

Generates IoT solution options for a user-submitted problem.

## Request Body

```json
{
  "problem": "I want to reduce wasted electricity in a small retail store.",
  "environment": "small_business",
  "budget": "medium",
  "skillLevel": "beginner",
  "region": "South Africa",
  "constraints": "I do not want to rewire the whole store."
}
```

## Request Fields

- `problem`: Required. The user's real-world problem.
- `environment`: Required. One of `home`, `small_business`, `farm`, `workshop`, `office`, or `other`.
- `budget`: Required. One of `low`, `medium`, or `high`.
- `skillLevel`: Required. One of `beginner`, `intermediate`, or `advanced`.
- `region`: Optional. Used later for supplier and compliance localization.
- `constraints`: Optional. Budget, installation, safety, time, or technical constraints.

## Response Body

```json
{
  "source": "fallback",
  "generatedAt": "2026-05-08T02:27:31.900Z",
  "problemSummary": "The user wants to reduce wasted electricity after hours.",
  "assumptions": ["The site has Wi-Fi coverage.", "The user wants a non-invasive first build."],
  "recommendedPathId": "balanced-monitoring",
  "options": [],
  "visualization": {},
  "course": {},
  "risks": [],
  "nextQuestions": []
}
```

## Error Responses

```json
{
  "error": "Please describe the IoT problem in at least 10 characters."
}
```

## Implementation Notes

- The frontend calls this route as a same-origin `POST` to `/api/solutions` with `Content-Type: application/json`.
- Successful responses include `source` (`ai` or `fallback`) and `generatedAt` so the frontend can display generation metadata.
- The frontend should not depend on free-form AI text.
- The backend should always return the same shape, whether the response comes from AI or fallback logic.
- Exact pricing and supplier availability should not be promised until real supplier integrations exist.
