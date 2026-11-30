import React from "react";
import Danger from "../../assets/Danger.png";

export default function DangerBanner() {
  return (
    <section className="relative w-full overflow-hidden rounded-2xl bg-black">
      <img
        src={Danger}
        alt="Stay vigilant about fake job offers"
        className="h-full w-full object-cover"
      />

      <div className="absolute inset-0 flex items-center px-8 py-10 md:px-16 lg:px-24">
        <div className="max-w-2xl text-white">
          <p className="text-3xl font-bold leading-tight md:text-5xl lg:text-6xl">
            Stay vigilant about
            <br />
            fake job offers
          </p>
          <p className="mt-6 text-lg font-semibold md:text-xl">We communicate only via</p>
          <p className="mt-2 text-xl font-bold text-[#4E4FEB] md:text-3xl">recruitment@AligntTechnologies.com</p>
        </div>
      </div>
    </section>
  );
}
