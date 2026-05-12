"use client";

import { useState } from "react";
import Image from "next/image";

interface Props {
  src: string;
  name: string;
  sizes?: string;
}

export default function SponsorImage({ src, name, sizes }: Props) {
  const [errored, setErrored] = useState(!src);

  if (errored) {
    return (
      <div
        className="w-full h-full rounded-lg flex items-center justify-center"
        style={{ background: "linear-gradient(135deg, #003399 0%, #121f3a 100%)" }}
      >
        <span className="text-sm font-bold text-white opacity-40 select-none text-center px-2">
          {name}
        </span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <Image
        src={src}
        alt={name}
        fill
        className="object-contain"
        sizes={sizes ?? "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"}
        onError={() => setErrored(true)}
        unoptimized={src.startsWith("http")}
      />
    </div>
  );
}
