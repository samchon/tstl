//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { _Assign_arguments } from "./_Assign_arguments";
import { _Linear_arguments } from "./_Linear_arguments";

/**
 * Resolve the constructor overload of a sequence container and fill it.
 *
 * Calls the handler of the matched overload: `empty` for no arguments,
 * `assign` for two, `copy` for an instance of `Source`, and `items` for an
 * array.
 *
 * @param Source Class whose instances select the copy overload.
 * @param args Arguments of the constructor.
 * @param handlers Fill functions, one per overload except that `assign` serves
 * both two-argument overloads. A container that is already empty when it
 * calls this function omits `empty`.
 */
export function _Construct_linear<T, SourceT>(
  Source: abstract new (...args: never[]) => SourceT,
  args: _Linear_arguments<T, SourceT>,
  handlers: {
    empty?: () => void;
    items: (items: T[]) => void;
    copy: (container: SourceT) => void;
    assign: (args: _Assign_arguments<T>) => void;
  },
): void {
  if (args.length === 0) handlers.empty?.();
  else if (args.length === 2) handlers.assign(args);
  else if (_Is_copy<T, SourceT>(args, Source)) handlers.copy(args[0]);
  else handlers.items(args[0]);
}

/**
 * Test whether the single constructor argument is a container to copy.
 *
 * @param args The single constructor argument.
 * @param Source Class of the containers to copy.
 * @returns Whether the argument is an instance of `Source`.
 */
function _Is_copy<T, SourceT>(
  args: [items: T[]] | [container: SourceT],
  Source: abstract new (...args: never[]) => SourceT,
): args is [container: SourceT] {
  return args[0] instanceof Source;
}
