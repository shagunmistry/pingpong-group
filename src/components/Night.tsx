import TablesDiagram from "./TablesDiagram";

export default function Night() {
  return (
    <section className="band night" id="night">
      <div className="in split">
        <TablesDiagram />
        <div>
          <h2>Play a game, switch, meet someone new</h2>
          <dl>
            <dt>Casual, rotating games</dt>
            <dd>Games are short and people move around, so you&apos;ll play with lots of different people.</dd>
            <dt>No partner needed</dt>
            <dd>Plenty of people come to things like this alone. The rotation does the introductions for you.</dd>
            <dt>As relaxed or competitive as you like</dt>
            <dd>Chat between games, or go looking for the toughest player in the room. Both are welcome.</dd>
          </dl>
        </div>
      </div>
    </section>
  );
}
