"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Marilena Pixner",
    role: "Head of SEO",
    quote: "We've seen a strong performance increase after implementing Prerender. Tangible revenue growth.",
    rating: 5,
  },
  {
    name: "Donald O'Connor",
    role: "CTO",
    quote: "I saw value almost immediately. The uptick in crawling activity and social media previews were instant.",
    rating: 5,
  },
  {
    name: "Eddison N.",
    role: "Frontend Lead",
    quote: "Enhancing the PageSpeed Insights score was a challenge. Their easy setup required zero dev effort.",
    rating: 5,
  },
  {
    name: "Harsha H.",
    role: "VP Engineering",
    quote: "Indexing is incredibly fast. We are crawling 10k pages per day perfectly.",
    rating: 5,
  },
  {
    name: "Denzell Bultman",
    role: "SEO Manager",
    quote: "We serve Google fully rendered pages across 5,700+ URLs per month. Setup was seamless.",
    rating: 5,
  },
  {
    name: "Guy Sasson",
    role: "Founder",
    quote: "We definitely saw an uptick in search… It was literally within hours of implementation.",
    rating: 5,
  },
];

function TestimonialCard({ testimonial }: { testimonial: typeof testimonials[0] }) {
  return (
    <div className="group relative glass-premium rounded-2xl p-6 min-w-[320px] max-w-[320px] mx-4 hover:border-white/[0.15] hover:bg-white/[0.04] transition-all duration-300 flex flex-col cursor-default">
      {/* Inner glow */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#00EA64]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className="relative z-10 flex flex-col flex-1">
        <div className="flex gap-1 mb-4">
          {Array.from({ length: testimonial.rating }).map((_, i) => (
            <Star key={i} className="h-4 w-4 fill-[#f59e0b] text-[#f59e0b]" />
          ))}
        </div>
        
        <p className="text-[14px] leading-relaxed text-white/70 flex-1 mb-6">
          &ldquo;{testimonial.quote}&rdquo;
        </p>
        
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#00FF73] to-[#00EA64] p-[1px]">
            <div className="w-full h-full rounded-full bg-[#111625] flex items-center justify-center text-white text-sm font-semibold">
              {testimonial.name.charAt(0)}
            </div>
          </div>
          <div>
            <div className="text-sm font-medium text-white group-hover:text-[#00EA64] transition-colors">{testimonial.name}</div>
            <div className="text-xs text-white/40">{testimonial.role}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Testimonials() {
  // Duplicate array to create endless scroll illusion
  const doubledTestimonials = [...testimonials, ...testimonials];

  return (
    <section className="relative py-32 overflow-hidden border-t border-white/[0.05]">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-[#8b5cf6]/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="container px-6 md:px-12 mx-auto max-w-7xl relative z-10 mb-16 text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-sm uppercase tracking-[0.3em] text-[#8b5cf6]/80 mb-4 font-semibold"
        >
          Wall of Love
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-5xl lg:text-6xl font-semibold gradient-text-white mb-6"
        >
          Loved by engineers.
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-white/50 text-base md:text-lg max-w-2xl mx-auto leading-relaxed font-light"
        >
          Join thousands of developers and SEO experts who rely on our platform to dominate search rankings.
        </motion.p>
      </div>

      {/* Marquee Wrapper with fading edges */}
      <div className="relative w-full max-w-[1400px] mx-auto overflow-hidden">
        <div className="absolute left-0 top-0 bottom-0 w-32 md:w-64 bg-gradient-to-r from-background to-transparent z-20 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-32 md:w-64 bg-gradient-to-l from-background to-transparent z-20 pointer-events-none" />
        
        <div className="flex w-[max-content] animate-marquee pb-4 pt-2 hover:[animation-play-state:paused]">
          {doubledTestimonials.map((t, i) => (
            <TestimonialCard key={`${t.name}-${i}`} testimonial={t} />
          ))}
        </div>
      </div>
    </section>
  );
}
