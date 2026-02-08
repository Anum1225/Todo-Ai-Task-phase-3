"use client";

import { motion } from "framer-motion";
import { UserPlus, PlusCircle, CheckCircle } from "lucide-react";
import { defaultSteps } from "./data";
import type { HowItWorksSectionProps, Step } from "./types";

// Icon mapping for Lucide icons
const iconMap: Record<string, React.ElementType> = {
  UserPlus,
  PlusCircle,
  CheckCircle,
};

interface StepCardProps {
  step: Step;
  isLast: boolean;
  index: number;
}

function StepCard({ step, isLast, index }: StepCardProps) {
  const IconComponent = iconMap[step.icon];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.2 }}
      className="relative flex flex-col items-center text-center group"
    >
      {/* Connecting Line (hidden on last item and mobile) */}
      {!isLast && (
        <div className="hidden lg:block absolute top-8 left-1/2 w-full h-0.5 border-t-2 border-dashed border-neutral-300 -z-10" />
      )}

      {/* Number Circle with Icon */}
      <div className="relative mb-6">
        <div className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center border-2 border-primary-100 group-hover:border-primary-500 group-hover:scale-110 transition-all duration-300 z-10 relative">
          {IconComponent && (
            <IconComponent className="w-8 h-8 text-primary-500 group-hover:text-primary-600 transition-colors" />
          )}
        </div>
        {/* Step Number Badge */}
        <div className="absolute -top-2 -right-2 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold shadow-md ring-4 ring-white z-20">
          {step.number}
        </div>
      </div>

      {/* Title */}
      <h3 className="text-xl font-bold text-neutral-900 mb-3">
        {step.title}
      </h3>

      {/* Description */}
      <p className="text-neutral-600 text-sm leading-relaxed max-w-xs">{step.description}</p>
    </motion.div>
  );
}

export function HowItWorksSection({
  overline = "HOW IT WORKS",
  title = "Get Started in 3 Simple Steps",
  steps = defaultSteps,
}: HowItWorksSectionProps) {
  return (
    <section id="how-it-works" className="py-24 bg-primary-50/50">
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-20">
          {/* Overline */}
          {overline && (
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-sm font-bold text-primary-600 uppercase tracking-widest"
            >
              {overline}
            </motion.span>
          )}

          {/* Title */}
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl lg:text-4xl xl:text-5xl font-bold text-neutral-900 mt-4"
          >
            {title}
          </motion.h2>
        </div>

        {/* Steps Grid - 1 col mobile, 3 col desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-8">
          {steps.map((step, index) => (
            <StepCard
              key={step.number}
              step={step}
              isLast={index === steps.length - 1}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
