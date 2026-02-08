'use client';

import { motion } from 'framer-motion';
import { Shield, Lock, Smartphone, Globe, CheckCircle } from 'lucide-react';

export function SecuritySection() {
    const features = [
        {
            icon: <Lock className="h-6 w-6 text-violet-500" />,
            title: 'Enterprise-Grade Encryption',
            description: 'Your data is secured with AES-256 bit encryption at rest and TLS 1.3 in transit.'
        },
        {
            icon: <Shield className="h-6 w-6 text-indigo-500" />,
            title: 'SOC 2 Compliant',
            description: 'We adhere to the highest industry standards for security and data privacy.'
        },
        {
            icon: <Smartphone className="h-6 w-6 text-blue-500" />,
            title: 'Mobile & Desktop Sync',
            description: 'Seamlessly access your tasks across all your devices with real-time updates.'
        },
        {
            icon: <Globe className="h-6 w-6 text-sky-500" />,
            title: 'Global Availability',
            description: 'Low-latency access from anywhere in the world via our edge network.'
        }
    ];

    return (
        <section className="py-24 bg-white relative overflow-hidden">
            {/* Background Gradients */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] -left-[10%] w-[40%] h-[40%] bg-violet-50/50 rounded-full blur-3xl opacity-60" />
                <div className="absolute bottom-[-10%] -right-[10%] w-[40%] h-[40%] bg-indigo-50/50 rounded-full blur-3xl opacity-60" />
            </div>

            <div className="container mx-auto px-4 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center max-w-3xl mx-auto mb-16"
                >
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 mb-6">
                        <Shield className="h-4 w-4 text-indigo-600" />
                        <span className="text-xs font-bold text-indigo-600 uppercase tracking-wide">Security First</span>
                    </div>
                    <h2 className="text-3xl md:text-5xl font-black text-neutral-900 mb-6 tracking-tight">
                        Uncompromising Security & <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600">Reliability</span>
                    </h2>
                    <p className="text-lg text-neutral-600 leading-relaxed">
                        We take your data seriously. Built on a foundation of trust, security, and performance.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            className="p-8 rounded-3xl bg-white border border-neutral-100 shadow-xl shadow-neutral-100/50 hover:shadow-2xl hover:shadow-indigo-100/50 transition-all group"
                        >
                            <div className="mb-6 p-4 rounded-2xl bg-neutral-50 group-hover:bg-indigo-50/50 transition-colors w-fit">
                                {feature.icon}
                            </div>
                            <h3 className="text-xl font-bold text-neutral-900 mb-3">{feature.title}</h3>
                            <p className="text-neutral-500 leading-relaxed text-sm">
                                {feature.description}
                            </p>
                        </motion.div>
                    ))}
                </div>

                {/* Integration Badges */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    className="mt-20 pt-10 border-t border-neutral-100 flex flex-col items-center"
                >
                    <p className="text-sm font-bold text-neutral-400 uppercase tracking-widest mb-8">Trusted by teams at</p>
                    <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                        {/* Placeholders for logos - in a real app, use SVGs */}
                        <h3 className="text-xl font-bold text-neutral-800">Acme Corp</h3>
                        <h3 className="text-xl font-bold text-neutral-800">GlobalTech</h3>
                        <h3 className="text-xl font-bold text-neutral-800">Nebula</h3>
                        <h3 className="text-xl font-bold text-neutral-800">Innovate</h3>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
