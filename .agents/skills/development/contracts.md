# Contracts

Check the C++ standard clause for each feature's accepted input, result, mutation, ordering, iterator validity, exceptions and complexity. Cite the clause from the [working draft](https://eel.is/c++draft/) by its stable name, such as `[alg.sort]`.

Fix behavior that departs from the standard or from its documentation, and improve internal logic freely, as long as the public API stays [compatible](../project/SKILL.md#compatibility). Keep a TypeScript adaptation the public API fixes, such as an asynchronous lock, a `ranges` overload or `push` returning the new size.

## Translations

| C++ | TSTL |
| --- | --- |
| A precondition violation with undefined behavior | No added check that costs the valid path |
| A standard exception, such as `std::out_of_range` | Its PascalCase class in `exception/`, such as `OutOfRange` |
| A blocking wait, lock or sleep | A `Promise` that settles when the C++ call would return |
| A `std::ranges` overload | A `ranges` function taking an array or container and delegating to the iterator form |

## Cost

Match the standard's complexity bound. Count comparisons, assignments or iterator moves to verify it; never time it.
