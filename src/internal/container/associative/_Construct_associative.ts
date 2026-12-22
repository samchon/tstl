//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IForwardIterator } from "../../../iterator/IForwardIterator";
import { _Is_array } from "../../functional/_Is_array";
import { _Is_iterator } from "../../iterator/_Is_iterator";
import { NativeArrayIterator } from "../../iterator/disposable/NativeArrayIterator";
import { IAssociativeConstructible } from "./IAssociativeConstructible";
import { _Associative_arguments } from "./_Associative_arguments";

/**
 * Resolve the constructor overload of an associative container, and fill it.
 *
 * A copy takes the options of the copied container. The other overloads pass
 * the options they were given, possibly fewer than declared, to `initialize`.
 * The array overload passes the items to `push`, or to `assign` as a range
 * when they number more than 32,768.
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
    // push() SPREADS ITS ITEMS AS CALL ARGUMENTS, WHICH OVERFLOWS THE STACK
    // FOR A LARGE ARRAY: assign() THE ARRAY AS A RANGE INSTEAD
    if (items.length <= MAX_PUSH_ARGUMENTS) target.push(...items);
    else
      target.assign(
        new NativeArrayIterator(items, 0),
        new NativeArrayIterator(items, items.length),
      );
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
  return _Is_array(args[0]);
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

/**
 * Largest array that the array constructor passes to `push` as call arguments.
 *
 * Engines limit the call arguments by the stack, JavaScriptCore at 65,536 and
 * V8 at about 120,000 on its default stack, so a smaller count also leaves room
 * for the stack the caller already uses.
 */
const MAX_PUSH_ARGUMENTS: number = 32_768;
