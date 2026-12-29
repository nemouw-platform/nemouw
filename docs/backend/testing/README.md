# Testing

The backend has two kinds of tests. Unit tests check the business rules, and integration tests check that the main user journeys work from end to end.

| | Unit tests | Integration tests |
|---|---|---|
| Checks | One class: calculations, validation, status changes, errors | The running app, over HTTP |
| Database | None, repositories are mocked | A real PostgreSQL with all migrations |
| Location | Same package as the class they cover | `flows` |
| Runs | Locally and in CI | Only in CI |

## Run the unit tests

```bash
docker compose run --rm backend mvn test
```

## What the integration tests cover

| Class | Journeys |
|---|---|
| `AuthFlowTest` | Sign-up, login, logout, taken email, reused refresh token |
| `SpecialistVerificationFlowTest` | Onboarding, verification, credentials, access from another syndicate, database triggers |
| `AccountSuspensionFlowTest` | An admin suspends a user and their session ends |

Testcontainers starts the database. S3 is replaced by a fake, and emails are written to files instead of being sent.

## When the tests run in CI

| Event | What runs | If a test fails |
|---|---|---|
| Pull request to `development` or `main` that changes `backend/` | Unit tests, integration tests, Docker build | The pull request shows a failed check |
| Push to `main` that starts a deploy | Unit tests, integration tests | No image is built and nothing is deployed |

The steps are in `.github/workflows/backend-tests.yml`.

## Adding a test

- **New business rule:** add a unit test for the expected result, the limits and the error. Name it after the behavior, such as `shouldRejectExpiredToken`.
- **New critical journey:** add an integration test. Use at most three per endpoint: success, no permission, and one failure.
- Skip getters, configuration and code that only passes a call through.

For where the test classes and helpers live, see [Package-by-feature architecture](../architecture/README.md#6-tests).
