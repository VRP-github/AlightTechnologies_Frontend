import React from 'react';
import { motion } from 'framer-motion';

const OurVision = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.8, ease: "easeOut" },
    },
  };

  return (
    <section className="relative py-24 overflow-hidden bg-slate-950 text-white">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full" />
      </div>

      <motion.div
        className="max-w-5xl mx-auto px-6 relative z-10"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
      >
        {/* Section Header */}
        <motion.div variants={itemVariants} className="mb-12">
          <span className="text-blue-400 font-semibold tracking-widest uppercase text-sm">
            Our Vision
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-tight text-center sm:text-left">
            <span className="bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent block">
              Exceptional Services.
            </span>
            <span className="text-blue-600 block">
              Outstanding Performance.
            </span>
          </h2>
        </motion.div>

        {/* The Core Vision Statement */}
        <motion.div variants={itemVariants} className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
          <div className="relative bg-slate-900/50 border border-white/10 p-8 md:p-12 rounded-2xl backdrop-blur-xl">
            <p className="text-xl md:text-2xl font-light leading-relaxed text-slate-200 italic">
              We envision a world where <span className="text-blue-400 font-medium">technology is a universal bridge</span>, not a barrier.
              By integrating people, processes, and technology with unparalleled expertise, we empower our clients through
              groundbreaking solutions. We are a community of innovators dedicated to breaking through technical limits
              and driving business forward through seamless, accessible integration - ensuring we consistently deliver the <span className="text-blue-400 font-medium">desired business outcomes.</span>
            </p>
          </div>
        </motion.div>

      </motion.div>
    </section>
  );
};

export default OurVision;