import { MEETUP_URL, SITE_NAME } from "@/lib/site";
import TrackedLink from "./TrackedLink";

export default function Join() {
  return (
    <section className="band join" id="join">
      <div className="in">
        <h2>Come play in the pilot</h2>
        <p>Join {SITE_NAME} on Meetup. The pilot season is free, and the venue and first night will be posted there first.</p>
        <TrackedLink
          className="btn dark"
          href={MEETUP_URL}
          event="meetup_click"
          properties={{ location: "join" }}
        >
          Join on Meetup
        </TrackedLink>
        <small>meetup.com/greenville-ping-pong · free to join</small>
      </div>
      <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <circle cx="600" cy="190" r="112" fill="url(#ballg)" />
        <path d="M0 262C110 214 190 232 290 200S470 236 560 214S740 164 850 196S1060 190 1200 226V400H0Z" fill="#8fb1ea" />
        <path d="M0 296C130 300 200 246 330 262S520 306 650 270S880 236 980 262S1120 290 1200 268V400H0Z" fill="#4f82dc" />
        <path d="M0 340C160 300 280 326 400 322S640 344 780 312S1040 318 1200 334V400H0Z" fill="#1f57bd" />
        <path d="M0 384C220 352 420 376 620 368S1000 350 1200 380V400H0Z" fill="#0d2f74" />
      </svg>
    </section>
  );
}
