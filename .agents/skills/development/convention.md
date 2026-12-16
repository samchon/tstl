# Conventions

These conventions apply to the package source. Moved, split and renamed code meets them too: remove each construct they forbid in the same change.

## Names

Name a public declaration after its C++ counterpart.

- Classes, interfaces, namespaces and type aliases use PascalCase, such as `Vector` for `std::vector` and `HashMap` for `std::unordered_map`.
- Methods and functions keep the standard's snake_case name, such as `push_back` and `lower_bound`.
- Interfaces and other object contracts take an `I` prefix, such as `IForwardIterator`.
- Type parameters naming an iterator use the C++ iterator category, such as `InputIterator` or `RandomAccessIterator`.

Name a non-public method or function `_Capitalized_snake_case`, such as `_Insert_by_range`, and a non-public field `snake_case_` with a trailing underscore, such as `source_`.

## Layout

- Put public declarations in `src/<topic>/<Name>.ts`, where the topic matches the standard header group: `algorithm`, `container`, `exception`, `functional`, `iterator`, `numeric`, `thread` or `utility`. Put abstract bases in `base/`, `std::ranges` overloads in `ranges/` and non-standard containers in `experimental/`.
- Put package-private code in `src/internal/`, organized by the data structure or algorithm it shares, never as a copy of the public tree.
- Route re-exports through each folder's `index.ts`, and namespaces through `module.ts`.

Open each file with the banner naming its documentation module: `std`, `std.base`, `std.experimental`, `std.ranges` or `std.internal`.

```typescript
//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================
```

## Formatting

Run `pnpm format` before each commit; [CI](testing/running.md#ci) fails when it changes a file. It leaves the whitespace between two tokens as written and does not break every line that overflows, so:

- Put one space after each `,` and `;` and around each binary operator, such as `for (let i: number = 0; i < n; ++i)`.
- Keep each line within 80 columns unless a string literal or a module specifier alone carries it past.

## Declarations

- Annotate variable, parameter and return types.
- Declare named functions with `function`. Write each overload signature, then one implementation.
- Constrain an iterator type parameter by the weakest iterator interface the algorithm needs. Wrap an input iterator in `Readonly` and an output iterator in `Writeonly`.

Keep every released public form, overload and alias under the [compatibility contract](../project/SKILL.md#compatibility). Keep no legacy form in non-public code: replace an old form and migrate its readers in the same change.

## Inputs

Trust declared types; callers match the contract.

- Never test a typed value for its type, shape or `NaN`.
- Never reject `Infinity`.

Branch at runtime only to:

- resolve an overload or narrow a declared union;
- choose an iterator-category-dependent algorithm, such as `advance` on a random-access iterator;
- choose a calculation by the numeric domain of an input, such as a series below a threshold or the limit at `Infinity`, with every bound and convergence test written so that `NaN` falls outside it and ends the calculation;
- throw the exception the standard specifies, as [contracts](contracts.md#translations) translate it.

## Algorithms

Each algorithm has one owner, so search for it before writing a helper.

Port each algorithm from the C++ standard's wording, a paper, or source under MIT, BSD, Apache-2.0, BSL-1.0, zlib or ISC, such as libc++, the Microsoft STL or Boost.Math. Never copy libstdc++ or other source under any other license. Keep the upstream citation and required attribution beside the port. Invent no algorithm where a published one covers the operation.

## Comments

Write JSDoc under the [writing rules](../prompting/documentation.md).

Document every public declaration and each overload: the comments in the emitted declarations are the package's API reference. [CI](testing/running.md#ci) fails on a built declaration without one.

Open each comment with one short line. After a blank line, detail only what the name, type and signature leave unsaid:

- preconditions and the accepted domain;
- half-open ranges as `[first, last)` and the returned position;
- mutation, ordering, stability and iterator invalidation;
- complexity when it is not linear in the range or differs from the standard;
- every departure from the C++ standard.

Use these tags in this order, each only when it adds information:

| Tag | Use |
| --- | --- |
| `@template T` | A type parameter whose role its name and constraint leave unsaid |
| `@param name` | Every parameter of the overload, in order |
| `@returns` | The returned value or position |
| `@throws {@link OutOfRange}` | Each exception type, with its condition |
| `@see` | The source of a ported formula or algorithm |

Write `@inheritDoc` alone on an override whose contract is unchanged; write a full comment when the override narrows or extends it. Mark a non-public overload or member `@internal`. Keep existing `@author` tags. Wrap comment lines at 80 columns.

Private declarations take the same form.

## Tooling

Use only the editor, git, search tools, TypeScript and repository scripts for repository work. Write no Python or other non-TypeScript script, even for a bulk edit. Ephemeral in-memory Node or TypeScript diagnostics may be run for profiling and CI artifact comparison without writing files to disk.
