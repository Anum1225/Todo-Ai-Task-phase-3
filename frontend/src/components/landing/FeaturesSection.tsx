"use client";

import { motion } from "framer-motion";
import { CheckSquare, Flag, BarChart3, Shield } from "lucide-react";
import { defaultFeatures } from "./data";
import type { FeaturesSectionProps, Feature } from "./types";

// Icon mapping for Lucide icons
const iconMap: Record<string, React.ElementType> = {
  CheckSquare,
  Flag,
  BarChart3,
  Shield,
};

interface FeatureCardProps {
  feature: Feature;
  index: number;
}

function FeatureCard({ feature, index }: FeatureCardProps) {
  const IconComponent = iconMap[feature.icon];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="p-6 rounded-xl bg-neutral-50 hover:bg-white hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group border border-transparent hover:border-neutral-100"
    >
      {/* Icon Container */}
      <div
        className={`w-14 h-14 ${feature.bgColor} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-sm`}
      >
        {IconComponent && (
          <IconComponent className={`w-7 h-7 ${feature.iconColor}`} />
        )}
      </div>

      {/* Title */}
      <h3 className="text-xl font-bold text-neutral-900 mb-3 group-hover:text-primary-600 transition-colors">
        {feature.title}
      </h3>

      {/* Description */}
      <p className="text-neutral-600 text-sm leading-relaxed">
        {feature.description}
      </p>
    </motion.div>
  );
}

export function FeaturesSection({
  overline = "FEATURES",
  title = "Everything You Need to Stay Organized",
  subtitle = "Powerful features designed to help you manage tasks effortlessly",
  features = defaultFeatures,
}: FeaturesSectionProps) {
  return (
    <section id="features" className="py-24 bg-white relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-1/2 left-0 w-64 h-64 bg-primary-50 rounded-full mix-blend-multiply filter blur-3xl opacity-50 -translate-y-1/2 -translate-x-1/2 -z-10" />

      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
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
            className="text-3xl lg:text-4xl xl:text-5xl font-bold text-neutral-900 mt-4 mb-6"
          >
            {title}
          </motion.h2>

          {/* Subtitle */}
          {subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg text-neutral-600 max-w-2xl mx-auto"
            >
              {subtitle}
            </motion.p>
          )}
        </div>

        {/* Feature Cards Grid - 1 col mobile, 2 col tablet, 4 col desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <FeatureCard key={feature.id} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
