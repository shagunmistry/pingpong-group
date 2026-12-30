"use client";

import { track } from "@vercel/analytics";
import { FAQ_QUESTIONS } from "@/lib/faq";

export default function Faq() {
  return (
    <section className="band" id="questions">
      <div className="in split faq">
        <div>
          <h2>Good questions</h2>
          <p className="lead">We&apos;re just getting the pilot off the ground, so a few details are still being locked in. Early members get to help decide.</p>
        </div>
        <div>
          {FAQ_QUESTIONS.map((item, i) => (
            <details key={item.q} open={i === 0}>
              <summary
                onClick={(e) => {
                  const details = e.currentTarget.closest("details");
                  if (details && !details.open) {
                    track("faq_open", { question: item.q });
                  }
                }}
              >
                {item.q}
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
