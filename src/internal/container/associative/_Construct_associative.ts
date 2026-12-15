//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IForwardIterator } from "../../../iterator/IForwardIterator";
import { _Is_iterator } from "../../iterator/_Is_iterator";
import { IAssociativeConstructible } from "./IAssociativeConstructible";
import { _Associative_arguments } from "./_Associative_arguments";

/**
 * Resolve the constructor overload of an associative container, and fill it.
 *
 * A copy takes the options of the copied container. The other overloads pass
 * the options they were given, possibly fewer than declared, to `initialize`.
 *
 * @param target Container under construction.
 * @param Source Class of the containers the copy constructor accepts.
 * @param args Arguments of the constructor.
 * @param copy Function that gets the options of a copied container.
 * @param initialize Function that sets up the empty container with the
 * options.
 */
export function _Construct_associative<
  Elem,
  SourceT extends IAssociativeConstructible<Elem, IteratorT>,
  IteratorT extends Readonly<IForwardIterator<Elem, IteratorT>>,
  Options extends unknown[],
>(
  target: SourceT,
  Source: abstract new (...args: never[]) => SourceT,
  args: _Associative_arguments<Elem, SourceT, Options>,
  copy: (container: SourceT) => Options,
  initialize: (...options: Options) => void,
): void {
  if (_Is_copy(args, Source)) {
    const [container]: [container: SourceT] = args;
    initialize(...copy(container));
    target.assign(container.begin(), container.end());
  } else if (_Is_items(args)) {
    const [items, ...options]: [items: Elem[], ...options: Options] = args;
    initialize(...options);
    target.push(...items);
  } else if (_Is_range(args)) {
    const [first, last, ...options]: [
      first: Readonly<IForwardIterator<Elem>>,
      last: Readonly<IForwardIterator<Elem>>,
      ...options: Options,
    ] = args;
    initialize(...options);
    target.assign(first, last);
  } else initialize(...args);
}

/**
 * Test whether the arguments select the copy constructor.
 *
 * @param args Arguments of the constructor.
 * @param Source Class of the containers the copy constructor accepts.
 */
function _Is_copy<Elem, SourceT, Options extends unknown[]>(
  args: _Associative_arguments<Elem, SourceT, Options>,
  Source: abstract new (...args: never[]) => SourceT,
): args is [container: SourceT] {
  return args.length === 1 && args[0] instanceof Source;
}

/**
 * Test whether the arguments select the overload taking an array of items.
 *
 * @param args Arguments of the constructor.
 */
function _Is_items<Elem, SourceT, Options extends unknown[]>(
  args: _Associative_arguments<Elem, SourceT, Options>,
): args is [items: Elem[], ...options: Options] {
  return args[0] instanceof Array;
}

/**
 * Test whether the arguments select the overload taking an iterator range.
 *
 * @param args Arguments of the constructor.
 */
function _Is_range<Elem, SourceT, Options extends unknown[]>(
  args: _Associative_arguments<Elem, SourceT, Options>,
): args is [
  first: Readonly<IForwardIterator<Elem>>,
  last: Readonly<IForwardIterator<Elem>>,
  ...options: Options,
] {
  return _Is_iterator(args[0]);
}
