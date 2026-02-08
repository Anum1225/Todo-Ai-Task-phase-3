'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Home, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export default function NotFound() {
    return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gray-50 relative overflow-hidden">
            {/* Background Gradients */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[20%] left-[20%] w-96 h-96 bg-violet-200/40 rounded-full blur-3xl" />
                <div className="absolute bottom-[20%] right-[20%] w-96 h-96 bg-blue-200/40 rounded-full blur-3xl" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="relative z-10 flex flex-col items-center text-center p-6 max-w-lg"
            >
                {/* 404 Number */}
                <h1 className="text-[150px] font-black leading-none text-transparent bg-clip-text bg-gradient-to-br from-violet-600 to-blue-600 opacity-20 select-none">
                    404
                </h1>

                <div className="space-y-6 -mt-10">
                    <h2 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
                        Page not found
                    </h2>
                    <p className="text-lg text-neutral-600">
                        Sorry, we couldn't find the page you're looking for. It might have been removed or moved to a new address.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                        <Button
                            asChild
                            variant="outline"
                            className="gap-2 h-12 px-6 rounded-xl border-neutral-200 hover:bg-white hover:text-violet-600 hover:border-violet-200 transition-all duration-300"
                        >
                            <Link href="#" onClick={() => window.history.back()}>
                                <ArrowLeft className="h-4 w-4" />
                                Go Back
                            </Link>
                        </Button>

                        <Button
                            asChild
                            className="gap-2 h-12 px-6 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-700 hover:to-blue-700 shadow-lg shadow-violet-200 transition-all duration-300 transform hover:-translate-y-0.5"
                        >
                            <Link href="/dashboard">
                                <Home className="h-4 w-4" />
                                Return Home
                            </Link>
                        </Button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
