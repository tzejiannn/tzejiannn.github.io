// A plain, large list of links. Used for projects and posts.
export default function IndexList({ items, onOpen }) {
  return (
    <ul className="index">
      {items.map(it => (
        <li key={it.to}>
          <button onClick={() => onOpen(it.to)}>
            <span className="index-name">{it.name}</span>
            <span className="index-line">{it.line}</span>
            <span className="index-side">{it.side}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
