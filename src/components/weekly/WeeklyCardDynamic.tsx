"use client";

import dynamic from "next/dynamic";

const WeeklyCard = dynamic(() => import("./WeeklyCard"), { ssr: false });
export default WeeklyCard;
