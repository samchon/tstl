# Workflow

Run each mission in three steps. Finish each step over the whole scope before starting the next.

1. Research the whole scope, including the uses and collisions of each export.
2. Develop the whole scope, changing each export with its readers.
3. Verify the whole scope in one round.

## Why one pass

Only researching, developing and testing the whole scope as one process exposes the shared causes and side effects behind individual issues.

Fixing issues one at a time leaves those causes in place. Fixing A then breaks B, fixing B breaks C, and fixing C breaks A again. A one-off patch per symptom, a monkey patch, hides its cause the same way.

## Rounds

A round is one finished build with the tests and their logs. Collect all its findings before fixing any.

Group the findings by cause as [repair](repair.md#before-editing) describes. Investigate and fix each cause with its side effects across the scope in one batch, never one symptom at a time. The next round checks the batch.

## No waiting

Never stop or wait before the mission is complete. While a test, background job, build or another worker's result is pending, develop, review or research.
