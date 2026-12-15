//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { _Assign_arguments } from "./_Assign_arguments";
import { _Linear_arguments } from "./_Linear_arguments";

/**
 * Resolve the constructor overload of a linear container, and fill it by the
 * matching handler.
 *
 * @param Source Class of the containers the copy constructor accepts.
 * @param args Arguments of the constructor.
 * @param handlers Fill the container for each overload; a container that is
 * already empty omits `empty`.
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

function _Is_copy<T, SourceT>(
  args: [items: T[]] | [container: SourceT],
  Source: abstract new (...args: never[]) => SourceT,
): args is [container: SourceT] {
  return args[0] instanceof Source;
}
