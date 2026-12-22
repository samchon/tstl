# TypeScript Standard Template Library
![tstl](https://user-images.githubusercontent.com/13158709/222362879-3da6c27f-8f73-4b1d-b63a-ec23ff51e71e.png)

```powershell
pnpm add tstl
```

[![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/samchon/tstl/blob/master/LICENSE)
[![npm version](https://badge.fury.io/js/tstl.svg)](https://www.npmjs.com/package/tstl)
[![Downloads](https://img.shields.io/npm/dm/tstl.svg)](https://www.npmjs.com/package/tstl)
[![Test Status](https://github.com/samchon/tstl/actions/workflows/test.yml/badge.svg)](https://github.com/samchon/tstl/actions/workflows/test.yml)
[![FOSSA Status](https://app.fossa.io/api/projects/git%2Bgithub.com%2Fsamchon%2Ftstl.svg?type=shield)](https://app.fossa.io/projects/git%2Bgithub.com%2Fsamchon%2Ftstl?ref=badge_shield)
[![Chat on Gitter](https://badges.gitter.im/samchon/tstl.svg)](https://gitter.im/samchon/tstl?utm_source=badge&utm_medium=badge&utm_campaign=pr-badge&utm_content=badge)

TSTL implements the containers, iterators, algorithms, functors and threading primitives of the C++ standard library in TypeScript. The names, signatures and complexities follow the C++ standard, with methods in `snake_case` and classes in `PascalCase`. See the [guide documents](https://github.com/samchon/tstl/wiki).

## Features

### Containers

  - **Linear Containers**
    - [Vector](https://github.com/samchon/tstl/blob/master/src/container/Vector.ts)
    - [Deque](https://github.com/samchon/tstl/blob/master/src/container/Deque.ts)
    - [List](https://github.com/samchon/tstl/blob/master/src/container/List.ts)
    - [ForwardList](https://github.com/samchon/tstl/blob/master/src/container/ForwardList.ts)
    - [VectorBoolean](https://github.com/samchon/tstl/blob/master/src/container/VectorBoolean.ts)
  - **Associative Containers**
    - *Tree-structured Containers*
      - [TreeSet](https://github.com/samchon/tstl/blob/master/src/container/TreeSet.ts)
      - [TreeMultiSet](https://github.com/samchon/tstl/blob/master/src/container/TreeMultiSet.ts)
      - [TreeMap](https://github.com/samchon/tstl/blob/master/src/container/TreeMap.ts)
      - [TreeMultiMap](https://github.com/samchon/tstl/blob/master/src/container/TreeMultiMap.ts)
    - *Hash-buckets based Containers*
      - [HashSet](https://github.com/samchon/tstl/blob/master/src/container/HashSet.ts)
      - [HashMultiSet](https://github.com/samchon/tstl/blob/master/src/container/HashMultiSet.ts)
      - [HashMap](https://github.com/samchon/tstl/blob/master/src/container/HashMap.ts)
      - [HashMultiMap](https://github.com/samchon/tstl/blob/master/src/container/HashMultiMap.ts)
  - **Adaptor Containers**
    - *Linear Adaptors*
      - [Queue](https://github.com/samchon/tstl/blob/master/src/container/Queue.ts)
      - [Stack](https://github.com/samchon/tstl/blob/master/src/container/Stack.ts)
      - [PriorityQueue](https://github.com/samchon/tstl/blob/master/src/container/PriorityQueue.ts)
    - *Associative Adaptors*
      - (experimental) [FlatSet](https://github.com/samchon/tstl/blob/master/src/experimental/container/FlatSet.ts)
      - (experimental) [FlatMultiSet](https://github.com/samchon/tstl/blob/master/src/experimental/container/FlatMultiSet.ts)
      - (experimental) [FlatMap](https://github.com/samchon/tstl/blob/master/src/experimental/container/FlatMap.ts)
      - (experimental) [FlatMultiMap](https://github.com/samchon/tstl/blob/master/src/experimental/container/FlatMultiMap.ts)

### Algorithms

  - [`<algorithm>`](https://eel.is/c++draft/algorithms): [one file per algorithm](https://github.com/samchon/tstl/tree/master/src/algorithm)
  - [`<numeric>`](https://eel.is/c++draft/numeric.ops): [folds, scans, `gcd` and `lcm`](https://github.com/samchon/tstl/tree/master/src/numeric)
  - [Special functions](https://eel.is/c++draft/sf.cmath): [Bessel, elliptic, gamma, zeta and others](https://github.com/samchon/tstl/tree/master/src/numeric/special_math)
  - [`std.ranges`](https://github.com/samchon/tstl/tree/master/src/ranges): the algorithms over a whole array or container

### Iterators

  - [`<iterator>`](https://eel.is/c++draft/iterators): [iterator interfaces, insert iterators and range access](https://github.com/samchon/tstl/tree/master/src/iterator)

### Functors and utilities

  - [`<functional>`](https://eel.is/c++draft/function.objects): [comparisons, logical and bitwise operations, `hash`](https://github.com/samchon/tstl/tree/master/src/functional)
    - [IComparable](https://github.com/samchon/tstl/blob/master/src/functional/IComparable.ts), which gives a class its own equality, order and hash
    - [IComputable](https://github.com/samchon/tstl/blob/master/src/numeric/IComputable.ts), which gives a class its own arithmetic
  - [`<utility>`](https://eel.is/c++draft/utility): [Pair](https://github.com/samchon/tstl/blob/master/src/utility/Pair.ts)
  - [`<exception>`](https://eel.is/c++draft/std.exceptions) and [`<system_error>`](https://eel.is/c++draft/syserr): [Exception](https://github.com/samchon/tstl/blob/master/src/exception/Exception.ts) and [its subclasses](https://github.com/samchon/tstl/tree/master/src/exception)

### Threads

These block an asynchronous function through a `Promise`, not the thread that runs it.

  - [ConditionVariable](https://github.com/samchon/tstl/blob/master/src/thread/ConditionVariable.ts)
  - [Mutex](https://github.com/samchon/tstl/blob/master/src/thread/Mutex.ts) and [TimedMutex](https://github.com/samchon/tstl/blob/master/src/thread/TimedMutex.ts)
  - [SharedMutex](https://github.com/samchon/tstl/blob/master/src/thread/SharedMutex.ts) and [SharedTimedMutex](https://github.com/samchon/tstl/blob/master/src/thread/SharedTimedMutex.ts)
  - [UniqueLock](https://github.com/samchon/tstl/blob/master/src/thread/UniqueLock.ts) and [SharedLock](https://github.com/samchon/tstl/blob/master/src/thread/SharedLock.ts)
  - [Semaphore](https://github.com/samchon/tstl/blob/master/src/thread/Semaphore.ts), [Latch](https://github.com/samchon/tstl/blob/master/src/thread/Latch.ts) and [Barrier](https://github.com/samchon/tstl/blob/master/src/thread/Barrier.ts)
  - [Singleton](https://github.com/samchon/tstl/blob/master/src/thread/Singleton.ts) and its variants, which C++ does not have

## Usage

```typescript
import std from "tstl";

const map: std.TreeMap<number, string> = new std.TreeMap();

map.emplace(1, "First");
map.emplace(4, "Fourth");
map.emplace(5, "Fifth");
map.set(9, "Ninth");

for (const it of map) console.log(it.first, it.second);

const it: std.TreeMap.Iterator<number, string> = map.lower_bound(3);
console.log(`lower bound of 3 is: ${it.first}, ${it.second}`);
```

Algorithms take iterators, and accept an array through `std.begin()` and `std.end()`, or as a whole in `std.ranges`:

```typescript
const values: number[] = [3, 1, 2];

std.sort(std.begin(values), std.end(values));
std.ranges.sort(values, std.greater);
```

## Development

See the [contribution guide](https://github.com/samchon/tstl/blob/master/CONTRIBUTING.md) for the development commands and the release workflow.

## Appendix

  - **Repositories**
    - [GitHub Repository](https://github.com/samchon/tstl)
    - [NPM Repository](https://www.npmjs.com/package/tstl)
  - **Documents**
    - [**Guide Documents**](https://github.com/samchon/tstl/wiki)
    - [Release Notes](https://github.com/samchon/tstl/releases)
  - **Extensions**
    - [ASTL](https://github.com/samchon/astl) - C++ STL for AssemblyScript
    - [ECol](https://github.com/samchon/ecol) - Collections dispatching events
    - [**TGrid**](https://github.com/samchon/tgrid) - Network & Thread extension
    - [Mutex-Server](https://github.com/samchon/mutex-server) - Critical sections in the network level
