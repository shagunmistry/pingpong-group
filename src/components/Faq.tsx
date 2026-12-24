const QUESTIONS = [
  {
    q: "When and where is the first meetup?",
    a: "We're choosing the date and place now. Join the group and you'll hear as soon as it's set. When you join, tell us your skill level, which nights suit you and what part of town you're in. That helps us pick.",
  },
  { q: "Do I need to be any good?", a: "No. Total beginners are welcome, and someone will be happy to show you the basics." },
  { q: "Can I come by myself?", a: "Yes, please do. You don't need a partner, because we rotate who plays whom." },
  { q: "What should I bring?", a: "Comfortable shoes, and your own paddle if you have one. Each event post will say what's provided." },
  { q: "What will it cost?", a: "If there's a cost for a meetup, you'll see it on the event page before you sign up." },
  {
    q: "I've never used Meetup. How does it work?",
    a: "Meetup is a website and phone app for local groups. Make an account, open our group and press the join button. When we post an event, you can say you're coming with one tap.",
  },
];

export default function Faq() {
  return (
    <section className="band" id="questions">
      <div className="in split faq">
        <div>
          <h2>Good questions</h2>
          <p className="lead">We&apos;re just getting started, so a few answers are still being worked out. Early members get to help decide.</p>
        </div>
        <div>
          {QUESTIONS.map((item, i) => (
            <details key={item.q} open={i === 0}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
