import { Quote, Star } from 'lucide-react'

const testimonials = [
  {
    quote:
      'We moved across three states and had internet scheduled before the truck was unpacked. The ZIP search was the only thing that actually matched our new address.',
    name: 'Marissa T.',
    location: 'Moved to Austin, TX',
    initials: 'MT',
    tone: 'bg-brand-100 text-brand-800',
  },
  {
    quote:
      'Every other site showed me the promo price. CableMover showed the price after the promo and the equipment fee. That changed which plan I picked.',
    name: 'Daniel R.',
    location: 'Switched in Columbus, OH',
    initials: 'DR',
    tone: 'bg-violet-100 text-violet-800',
  },
  {
    quote:
      'I compared fiber, cable, and 5G home internet in one place and stopped guessing. The savings calculator was weirdly accurate.',
    name: 'Priya S.',
    location: 'New customer in Charlotte, NC',
    initials: 'PS',
    tone: 'bg-amber-100 text-amber-800',
  },
]

export function Testimonials() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {testimonials.map((testimonial) => (
        <figure
          key={testimonial.name}
          className="relative flex h-full flex-col rounded-3xl border border-ink-200/80 bg-white p-6 shadow-sm"
        >
          <Quote className="size-8 text-brand-200" aria-hidden="true" />
          <blockquote className="mt-4 flex-1 text-sm leading-7 text-ink-700">
            “{testimonial.quote}”
          </blockquote>
          <div className="mt-5 flex items-center gap-1 text-accent-500" aria-label="5 out of 5 stars">
            {Array.from({ length: 5 }).map((_, index) => (
              <Star key={index} className="size-3.5 fill-current" />
            ))}
          </div>
          <figcaption className="mt-4 flex items-center gap-3 border-t border-ink-100 pt-4">
            <span
              className={`grid size-10 place-items-center rounded-full text-xs font-bold ${testimonial.tone}`}
            >
              {testimonial.initials}
            </span>
            <div>
              <p className="text-sm font-semibold text-ink-950">
                {testimonial.name}
              </p>
              <p className="text-xs text-ink-500">{testimonial.location}</p>
            </div>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
