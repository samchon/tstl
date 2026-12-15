//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IForwardIterator } from "../../../iterator/IForwardIterator";

/**
 * Arguments of an associative container's constructor overloads.
 *
 * @template Elem Element type of the initial items and range.
 * @template SourceT Container type the copy constructor copies.
 * @template Options Trailing options, such as the comparator.
 */
export type _Associative_arguments<Elem, SourceT, Options extends unknown[]> =
  | [container: SourceT]
  | [items: Elem[], ...options: Options]
  | [
      first: Readonly<IForwardIterator<Elem>>,
      last: Readonly<IForwardIterator<Elem>>,
      ...options: Options,
    ]
  | Options;
