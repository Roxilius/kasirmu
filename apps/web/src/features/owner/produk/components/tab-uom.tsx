"use client";

import type { Uom } from "@kasirmu/types";
import { UomManager } from "./uom-manager";

export function TabUom({ uoms }: { uoms: Uom[] }) {
  return <UomManager uoms={uoms} />;
}
