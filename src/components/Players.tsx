const PLAYERS = [
  { color: "#e5323a", title: "The first-timer", text: "Never held a paddle? Someone will happily show you the basics." },
  { color: "#1c66e0", title: "The garage champ", text: "You ruled the family table growing up. Time to see if it still counts." },
  { color: "#e8548f", title: "The rusty one", text: "It's been ten years. A few rallies in, your hands will remember." },
  { color: "#262b38", title: "The serious player", text: "You have your own paddle and opinions about spin. Good games await." },
];

export default function Players() {
  return (
    <section className="band">
      <div className="in">
        <h2>You&apos;ll fit in, whichever player you are</h2>
        <ul className="four">
          {PLAYERS.map((player) => (
            <li key={player.title}>
              <svg viewBox="0 0 200 320" style={{ color: player.color }} aria-hidden="true">
                <use href="#pad" />
              </svg>
              <h3>{player.title}</h3>
              <p>{player.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
