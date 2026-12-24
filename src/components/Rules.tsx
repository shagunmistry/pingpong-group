const RULES = [
  { big: "11", text: "First to 11 points wins the game, but you have to win by two." },
  { big: "2", text: "Each player serves twice, then the other player serves twice." },
  { big: "1", text: "The ball gets one bounce on your side. Hit it back before it bounces again." },
];

export default function Rules() {
  return (
    <section className="band rules" id="rules">
      <div className="in split">
        <div>
          <h2>All the rules you need for your first game</h2>
          <ul>
            {RULES.map((rule) => (
              <li key={rule.big}>
                <b>{rule.big}</b>
                <span>{rule.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <svg viewBox="0 0 560 330" role="img" aria-label="Side view of a serve: the ball bounces once on the server's side, clears the net, then bounces on the other side">
          <path d="M70 300L95 190M490 300L465 190" stroke="#10203f" strokeWidth="10" strokeLinecap="round" />
          <ellipse cx="280" cy="304" rx="250" ry="12" fill="#10203f" opacity=".25" />
          <rect x="20" y="176" width="520" height="20" rx="3" fill="#1557c9" />
          <rect x="20" y="176" width="520" height="6" fill="#fff" />
          <path d="M280 176V134" stroke="#fff" strokeWidth="7" />
          <path d="M62 92Q112 108 152 164Q272 24 410 164Q462 92 522 82" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="1 12" strokeLinecap="round" />
          <circle cx="62" cy="92" r="13" fill="url(#ballg)" opacity=".75" />
          <circle cx="152" cy="163" r="13" fill="url(#ballg)" />
          <circle cx="410" cy="163" r="13" fill="url(#ballg)" />
          <circle cx="522" cy="82" r="13" fill="url(#ballg)" opacity=".75" />
          <g className="labels" fill="#fff" fontSize="21" fontWeight="600" textAnchor="middle">
            <text x="182" y="230">Your side first</text>
            <text x="392" y="230">Then theirs</text>
            <text x="280" y="36">Over the net</text>
            <text x="56" y="62">Serve</text>
          </g>
        </svg>
      </div>
    </section>
  );
}
