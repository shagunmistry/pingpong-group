import { MEETUP_URL, SITE_NAME } from "@/lib/site";
import TrackedLink from "./TrackedLink";

export default function Header() {
  return (
    <header>
      <div className="in">
        <a className="name" href="#top">
          <svg aria-hidden="true">
            <use href="#pad" />
          </svg>
          {SITE_NAME}
        </a>
        <nav aria-label="Page">
          <a href="#league">Pilot season</a>
          <a href="#night">What to expect</a>
          <a href="#rules">Quick rules</a>
          <a href="#questions">Questions</a>
        </nav>
        <TrackedLink
          className="btn"
          href={MEETUP_URL}
          event="meetup_click"
          properties={{ location: "header" }}
        >
          Join us
        </TrackedLink>
      </div>
    </header>
  );
}
