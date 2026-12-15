//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { ITreeContainer } from "../../internal/container/associative/ITreeContainer";
import { Entry } from "../../utility/Entry";
import { IPair } from "../../utility/IPair";
import { MapContainer } from "./MapContainer";

/**
 * Interface of the maps that keep their entries in key order.
 *
 * @template T Type of the mapped values.
 * @template Unique `true` when the map keeps at most one entry per key.
 * @template Source Type of the implementing map.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface ITreeMap<
  Key,
  T,
  Unique extends boolean,
  Source extends ITreeMap<Key, T, Unique, Source, IteratorT, ReverseT>,
  IteratorT extends ITreeMap.Iterator<
    Key,
    T,
    Unique,
    Source,
    IteratorT,
    ReverseT
  >,
  ReverseT extends ITreeMap.ReverseIterator<
    Key,
    T,
    Unique,
    Source,
    IteratorT,
    ReverseT
  >,
> extends MapContainer<Key, T, Unique, Source, IteratorT, ReverseT>,
    ITreeContainer<
      Key,
      Entry<Key, T>,
      Source,
      IteratorT,
      ReverseT,
      IPair<Key, T>
    > {}

/**
 * Iterator types of `ITreeMap`.
 */
export namespace ITreeMap {
  /**
   * Iterator over the entries of an `ITreeMap`.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type Iterator<
    Key,
    T,
    Unique extends boolean,
    Source extends ITreeMap<Key, T, Unique, Source, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, T, Unique, Source, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<
      Key,
      T,
      Unique,
      Source,
      IteratorT,
      ReverseT
    >,
  > = MapContainer.Iterator<Key, T, Unique, Source, IteratorT, ReverseT>;

  /**
   * Reverse iterator over the entries of an `ITreeMap`.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type ReverseIterator<
    Key,
    T,
    Unique extends boolean,
    Source extends ITreeMap<Key, T, Unique, Source, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, T, Unique, Source, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<
      Key,
      T,
      Unique,
      Source,
      IteratorT,
      ReverseT
    >,
  > = MapContainer.ReverseIterator<Key, T, Unique, Source, IteratorT, ReverseT>;
}
