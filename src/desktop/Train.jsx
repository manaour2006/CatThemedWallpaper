export default function Train({ sakura, night, board }) {
  const livery = (night ? 'night' : 'day') + (sakura ? '-spring' : '')
  return (
    <button className="local-train" title="Valley Express" aria-label="Board train" onClick={board}>
      <img src={'/images/express-' + livery + '.png'} alt="" draggable={false} />
      <i className="coupling-rod" />
      <i className="headlight" />
      <i className="steam"><b /><b /><b /><b /></i>
    </button>
  )
}
