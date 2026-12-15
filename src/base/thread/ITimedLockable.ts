//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { ILockable } from "./ILockable";

/**
 * Exclusive-lock interface with bounded acquisition attempts.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface ITimedLockable extends ILockable {
  /**
   * Attempt to acquire the exclusive lock before the timeout elapses.
   *
   * @param ms Maximum time to wait, in milliseconds.
   * @returns `true` when the exclusive lock was acquired.
   */
  try_lock_for(ms: number): Promise<boolean>;

  /**
   * Attempt to acquire the exclusive lock by the given deadline.
   *
   * @param at Wall-clock deadline.
   * @returns `true` when the exclusive lock was acquired.
   */
  try_lock_until(at: Date): Promise<boolean>;
}
