import { MEETUP_URL } from "@/lib/site";
import TrackedLink from "./TrackedLink";

export default function Hero() {
  return (
    <>
      <section className="hero">
        <div className="court">
          <div className="say">
            <h1>Come play ping pong in Greenville</h1>
            <p>A friendly group for adults of every skill level. Come solo or bring a friend. We&apos;ll find you a game.</p>
            <TrackedLink
              className="btn"
              href={MEETUP_URL}
              event="meetup_click"
              properties={{ location: "hero" }}
            >
              Join the free pilot
            </TrackedLink>
            <small>Free pilot season. Venue and first night announced on Meetup.</small>
          </div>
          <div className="pic">
            <svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Two ping pong paddles hitting an orange ball across a blue table">
              <g fill="#0a1c44" opacity=".35">
                <use href="#blade" transform="translate(56 304) rotate(38 122 134) scale(1.22)" />
                <use href="#blade" transform="translate(352 60) rotate(214 122 134) scale(1.22)" />
              </g>
              <g color="#e5323a">
                <use href="#pad" width="244" height="390" transform="translate(34 274) rotate(38 122 134)" />
              </g>
              <g color="#1b1f2a">
                <use href="#pad" width="244" height="390" transform="translate(330 30) rotate(214 122 134)" />
              </g>
              <g transform="translate(305 285)">
                <g className="fly">
                  <ellipse cx="22" cy="30" rx="27" ry="24" fill="#0a1c44" opacity=".35" />
                  <circle className="lift" r="32" fill="url(#ballg)" />
                </g>
              </g>
            </svg>
          </div>
        </div>
      </section>
      <div className="net" aria-hidden="true">
        <i />
      </div>
    </>
  );
}
