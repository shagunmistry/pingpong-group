const COLORS = ["#e5323a", "#ff9330", "#e8548f", "#10203f", "#7a4fd0", "#0f8f86"];
const BALLS = [
  { dx: 42, y: 170 },
  { dx: 98, y: 290 },
  { dx: 50, y: 196 },
];
const ARROW = {
  fill: "none",
  stroke: "#e5323a",
  strokeWidth: 5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export default function TablesDiagram() {
  return (
    <svg viewBox="0 0 560 470" role="img" aria-label="Three ping pong tables seen from above, with players moving to the next table after each game">
      {BALLS.map((ball, i) => {
        const x = 30 + i * 180;
        return (
          <g key={x}>
            <rect x={x + 8} y="112" width="140" height="256" fill="#10203f" opacity=".18" />
            <rect x={x} y="102" width="140" height="256" fill="#1557c9" stroke="#fff" strokeWidth="6" />
            <path d={`M${x + 70} 102V358`} stroke="#fff" strokeWidth="2.5" />
            <path d={`M${x - 9} 230H${x + 149}`} stroke="#10203f" strokeWidth="7" />
            <path d={`M${x - 9} 227H${x + 149}`} stroke="#fff" strokeWidth="3" />
            <circle cx={x + 70} cy="62" r="25" fill={COLORS[i]} />
            <circle cx={x + 70} cy="398" r="25" fill={COLORS[i + 3]} stroke="#fff" strokeWidth="2" />
            <circle cx={x + ball.dx} cy={ball.y} r="8" fill="#ff9330" />
            {i < BALLS.length - 1 && (
              <>
                <path {...ARROW} d={`M${x + 104} 50Q${x + 160} 14 ${x + 212} 42`} />
                <path {...ARROW} d={`M${x + 198} 26L${x + 214} 43L${x + 192} 49`} />
                <path {...ARROW} d={`M${x + 216} 412Q${x + 160} 450 ${x + 108} 420`} />
                <path {...ARROW} d={`M${x + 122} 436L${x + 106} 419L${x + 128} 413`} />
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
