//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { ITreeSet } from "../../base/container/ITreeSet";
import { SetElementList } from "../container/associative/SetElementList";
import { Comparator } from "../functional/Comparator";
import { XTree } from "./XTree";
import { XTreeNode } from "./XTreeNode";

export abstract class SetTree<
  Key,
  Unique extends boolean,
  Source extends ITreeSet<
    Key,
    Unique,
    Source,
    SetElementList.Iterator<Key, Unique, Source>,
    SetElementList.ReverseIterator<Key, Unique, Source>
  >,
> extends XTree<SetElementList.Iterator<Key, Unique, Source>> {
  private source_: Source;

  private key_comp_: Comparator<Key>;

  /* ---------------------------------------------------------
        CONSTRUCTOR
    --------------------------------------------------------- */
  public constructor(
    set: Source,
    comp: Comparator<Key>,
    it_comp: Comparator<SetElementList.Iterator<Key, Unique, Source>>,
  ) {
    super(it_comp);
    this.source_ = set;

    this.key_comp_ = comp;
  }

  /**
   * @internal
   */
  public static _Swap_source<
    Key,
    Unique extends boolean,
    Source extends ITreeSet<
      Key,
      Unique,
      Source,
      SetElementList.Iterator<Key, Unique, Source>,
      SetElementList.ReverseIterator<Key, Unique, Source>
    >,
  >(x: SetTree<Key, Unique, Source>, y: SetTree<Key, Unique, Source>): void {
    [x.source_, y.source_] = [y.source_, x.source_];
  }

  /* ---------------------------------------------------------
        FINDERS
    --------------------------------------------------------- */
  public abstract nearest_by_key(
    val: Key,
  ): XTreeNode<SetElementList.Iterator<Key, Unique, Source>> | null;

  public lower_bound(val: Key): SetElementList.Iterator<Key, Unique, Source> {
    const node: XTreeNode<SetElementList.Iterator<Key, Unique, Source>> | null =
      this.nearest_by_key(val);

    if (node === null) return this.source_.end();
    else if (this.key_comp_(node.value.value, val))
      // it < key
      return node.value.next();
    else return node.value;
  }
  public abstract upper_bound(
    val: Key,
  ): SetElementList.Iterator<Key, Unique, Source>;

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  public source(): Source {
    return this.source_;
  }

  public key_comp(): Comparator<Key> {
    return this.key_comp_;
  }
}
