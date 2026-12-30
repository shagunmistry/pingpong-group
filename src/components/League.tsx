import { LEAGUE, MEETUP_URL } from "@/lib/site";
import TrackedLink from "./TrackedLink";

const STEPS = [
  {
    title: "Join free on Meetup",
    text: "Membership is free. RSVP for each weekly night so we know who's coming and can plan tables.",
  },
  {
    title: "Rotating-partner ladder",
    text: "You get new teammates and opponents every night. Come solo — the rotation does the introductions.",
  },
  {
    title: "Weekly re-ranking",
    text: "We adjust the ladder after each night so games stay close and you're always playing at your level.",
  },
  {
    title: "Venue & first night",
    text: "We're confirming the venue and start date now. Details will be posted on Meetup first.",
  },
];

export default function League() {
  return (
    <section className="band league" id="league">
      <div className="in">
        <h2>The free pilot season</h2>
        <p className="lead">
          {LEAGUE.format} for adults in Greenville. No partner needed, no
          experience required. {LEAGUE.status}.
        </p>
        <ol className="steps">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <b>{i + 1}</b>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="league-cta">
          <TrackedLink
            className="btn"
            href={MEETUP_URL}
            event="meetup_click"
            properties={{ location: "league" }}
          >
            Join the pilot on Meetup
          </TrackedLink>
        </p>
      </div>
    </section>
  );
}
