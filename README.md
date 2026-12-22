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

Implementation of STL (Standard Template Library) in TypeScript.
  - Containers
  - Iterators
  - Algorithms
  - Functors

**TSTL** is an open-source project providing features of STL, migrated from *C++* to *TypeScript*. You can enjoy the STL's own specific *containers*, *algorithms* and *functors* in the JavaScript. If TypeScript, you also can take advantage of type restrictions and generic programming with the TypeScript.

Below components are list of provided objects in the **TSTL**. If you want to know more about the **TSTL**, then please read the [**Guide Documents**](https://github.com/samchon/tstl/wiki).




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
    - *Hash-buckets based Container*
      - [HashSet](https://github.com/samchon/tstl/blob/master/src/container/HashSet.ts)
      - [HashMultiSet](https://github.com/samchon/tstl/blob/master/src/container/HashMultiSet.ts)
      - [HashMap](https://github.com/samchon/tstl/blob/master/src/container/HashMap.ts)
      - [HashMultiMap](https://github.com/samchon/tstl/blob/master/src/container/HashMultiMap.ts)
  - **Adaptor Containers**
    - *Linear Adaptors*
      - [Queue](https://github.com/samchon/tstl/blob/master/src/container/Queue.ts)
      - [Stack](https://github.com/samchon/tstl/blob/master/src/container/Stack.ts)
      - [PriorityQueue](https://github.com/samchon/tstl/blob/master/src/container/PriorityQueue.ts)
    - Associative Adaptors
      - (experimental) [FlatSet](https://github.com/samchon/tstl/blob/master/src/experimental/container/FlatSet.ts)
      - (experimental) [FlatMultiSet](https://github.com/samchon/tstl/blob/master/src/experimental/container/FlatMultiSet.ts)
      - (experimental) [FlatMap](https://github.com/samchon/tstl/blob/master/src/experimental/container/FlatMap.ts)
      - (experimental) [FlatMultiMap](https://github.com/samchon/tstl/blob/master/src/experimental/container/FlatMultiMap.ts)

### Algorithms
- [`<algorithm>`](http://www.cplusplus.com/reference/algorithm/)
    - [source](https://github.com/samchon/tstl/tree/master/src/algorithm), one file per algorithm: iterations, modifiers, partitions, sortings, binary searches, merge and set operations, heaps and mathematics

### Functors
  - [`<exception>`](http://www.cplusplus.com/reference/exception/)
    - [Exception](https://github.com/samchon/tstl/blob/master/src/exception/Exception.ts)
      - [LogicError](https://github.com/samchon/tstl/blob/master/src/exception/LogicError.ts)
      - [RuntimeError](https://github.com/samchon/tstl/blob/master/src/exception/RuntimeError.ts)
  - [`<functional>`](http://www.cplusplus.com/reference/functional/)
    - [IComparable](https://github.com/samchon/tstl/blob/master/src/functional/IComparable.ts)
    - [IPointer](https://github.com/samchon/tstl/blob/master/src/functional/IPointer.ts)
  - [`<utility>`](http://www.cplusplus.com/reference/utility/)
    - [Pair](https://github.com/samchon/tstl/blob/master/src/utility/Pair.ts)
  - [`<numeric>`](https://eel.is/c++draft/numeric.ops)
    - [IComputable](https://github.com/samchon/tstl/blob/master/src/numeric/IComputable.ts)
    - [operations](https://github.com/samchon/tstl/tree/master/src/numeric)
    - [special math](https://eel.is/c++draft/sf.cmath)
  - [`<thread>`](https://github.com/samchon/tstl/tree/master/src/thread)
    - [ConditionVariable](https://github.com/samchon/tstl/blob/master/src/thread/ConditionVariable.ts)
    - [Mutex](https://github.com/samchon/tstl/blob/master/src/thread/Mutex.ts) & [TimedMutex](https://github.com/samchon/tstl/blob/master/src/thread/TimedMutex.ts)
    - [SharedMutex](https://github.com/samchon/tstl/blob/master/src/thread/SharedMutex.ts) & [SharedTimedMutex](https://github.com/samchon/tstl/blob/master/src/thread/SharedTimedMutex.ts)
    - [Semaphore](https://github.com/samchon/tstl/blob/master/src/thread/Semaphore.ts)
    - [Latch](https://github.com/samchon/tstl/blob/master/src/thread/Latch.ts)
    - [Barrier](https://github.com/samchon/tstl/blob/master/src/thread/Barrier.ts)




## Installation
### NPM Module
Installing **TSTL** in *NodeJS* is very easy. Just install with the `npm`

```powershell
pnpm add tstl
```

### Usage
``` typescript
import std from "tstl";

function main(): void
{
    const map: std.TreeMap<number, string> = new std.TreeMap();

    map.emplace(1, "First");
    map.emplace(4, "Fourth");
    map.emplace(5, "Fifth");
    map.set(9, "Ninth");

    for (const it of map)
        console.log(it.first, it.second);

    const it: std.TreeMap.Iterator<number, string> = map.lower_bound(3);
    console.log(`lower bound of 3 is: ${it.first}, ${it.second}`);
}
main();
```




## Development

Use the pnpm version pinned in the root manifest. The repository root is the
published library, and each unit suite sits beside its source in `src`.

```powershell
pnpm install --frozen-lockfile
pnpm build
pnpm test
```

See the [contribution guide](https://github.com/samchon/tstl/blob/master/CONTRIBUTING.md) for development commands and the release workflow.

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
