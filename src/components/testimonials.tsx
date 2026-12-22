import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { RevealText } from "@/components/reveal-text";

const TESTIMONIALS = [
  {
    quote:
      "Joel has a thoughtful ability to turn a brand's vision into a clear, functional website. For Designed Spaces by Yemi, he created a website that reflects the character of our practice and gives our work room to speak. Every design decision served a purpose.",
    name: "Omoyemi Olayiwola",
    role: "Creative Lead, Designed Spaces by Yemi",
  },
  {
    quote:
      "Beyond his technical skills, Joel takes the time to understand what you want, listens patiently, and delivers. What sets him apart is how he thinks about business goals. Our booking conversions doubled after the redesign.",
    name: "Evan Michael",
    role: "H.O.P, EvanMicky Photography",
  },
  {
    quote:
      "I highly recommend Joel as a skilled and reliable front-end developer. Across 6+ years of collaborations, he has consistently brought close attention to design, responsiveness, and user experience — turning ideas into clean, functional websites.",
    name: "Tolu Adeyemi",
    role: "CEO, Meedyianexus",
  },
];

export function Testimonials() {
  return (
    <section className="lp-section border-t border-[var(--border)]">
      <div className="mb-12 lg:mb-14 max-w-2xl">
        <RevealText as="h2" className="lp-heading !mb-0">
          Client <em>perspectives.</em>
        </RevealText>
      </div>

      <div className="grid md:grid-cols-3 gap-10 lg:gap-12">
        {TESTIMONIALS.map((t, i) => (
          <RevealOnScroll
            key={t.name}
            delayMs={80 * i}
            className="lp-testimonial"
          >
            <div>
              <span
                aria-hidden="true"
                className="block text-6xl leading-[0.65] text-[var(--primary)] mb-4 select-none"
                style={{ fontFamily: "var(--font-manga-heading)" }}
              >
                “
              </span>
              <p className="lp-testimonial-quote">{t.quote}</p>
            </div>
            <div className="lp-testimonial-attribution">
              <span className="lp-testimonial-name">{t.name}</span>
              <span className="lp-testimonial-role">{t.role}</span>
            </div>
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}
