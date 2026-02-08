import { Quote, Star } from "lucide-react";
import { defaultTestimonials } from "./data";
import type { TestimonialsSectionProps, Testimonial } from "./types";
import { cn } from "@/lib/utils";

interface TestimonialCardProps {
  testimonial: Testimonial;
}

function TestimonialCard({ testimonial }: TestimonialCardProps) {
  return (
    <div className="group relative bg-white p-8 rounded-2xl border border-neutral-100 shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all duration-300">

      {/* Decorative gradient blob on hover */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-50 to-violet-50 rounded-bl-[100px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      {/* Quote Icon & Stars */}
      <div className="relative flex items-center justify-between mb-6">
        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
          <Quote className="w-5 h-5 fill-current" />
        </div>
        <div className="flex gap-0.5">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
          ))}
        </div>
      </div>

      {/* Quote Text */}
      <p className="relative text-neutral-600 mb-8 leading-relaxed font-medium">
        &quot;{testimonial.quote}&quot;
      </p>

      {/* Author Info */}
      <div className="relative flex items-center gap-4 pt-6 border-t border-neutral-50 group-hover:border-indigo-50 transition-colors">
        {/* Avatar */}
        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 p-[2px]">
          <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-indigo-600 font-bold text-lg">
            {testimonial.author.name.charAt(0)}
          </div>
        </div>

        <div>
          <p className="font-bold text-neutral-900 group-hover:text-indigo-900 transition-colors">
            {testimonial.author.name}
          </p>
          {(testimonial.author.role || testimonial.author.company) && (
            <p className="text-sm text-neutral-500 font-medium">
              {testimonial.author.role}
              {testimonial.author.role && testimonial.author.company && (
                <span className="text-indigo-600 opacity-60"> @ </span>
              )}
              {testimonial.author.company}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function TestimonialsSection({
  overline = "Testimonials",
  title = "Loved by thousands",
  testimonials = defaultTestimonials,
}: TestimonialsSectionProps) {
  return (
    <section id="testimonials" className="py-24 bg-white relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-indigo-50/50 rounded-full blur-3xl -z-10 opacity-60" />

      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-xs font-semibold uppercase tracking-wider mb-6">
            <Star className="w-3 h-3 fill-current" />
            {overline}
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-neutral-900 mb-6 tracking-tight">
            {title} of productive teams
          </h2>
          <p className="text-lg text-neutral-500 leading-relaxed">
            Join the community of creators, developers, and teams who have transformed their workflow with TaskFlow.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
          {testimonials.map((testimonial, idx) => (
            <div key={testimonial.id} className={cn("h-full", idx === 1 ? "md:-mt-8" : "")}>
              <TestimonialCard testimonial={testimonial} />
            </div>
          ))}
        </div>

        {/* Social Proof Bar */}
        <div className="mt-20 pt-10 border-t border-neutral-100 flex flex-wrap justify-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
          {/* Placeholders for logos - in a real app these would be SVGs */}
          {['Acme Corp', 'GlobalBank', 'TechStart', 'Innovate', 'FutureLabs'].map(logo => (
            <span key={logo} className="text-xl font-bold text-neutral-400">{logo}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
