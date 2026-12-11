/** Ilustración del libro envuelto en papel kraft con cordel y lacre. */
export function Parcel({ tag }: { tag?: string }) {
  return (
    <div className="parcel" role="img" aria-label="Un libro envuelto en papel de estraza, atado con cordel y sellado con lacre">
      <span className="twine-v" />
      <span className="twine-h" />
      <span className="seal">E</span>
      {tag ? <span className="tag">{tag}</span> : null}
    </div>
  );
}
