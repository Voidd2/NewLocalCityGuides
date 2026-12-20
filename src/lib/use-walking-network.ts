"use client";
import { useEffect, useState } from "react";
import { WalkingNetwork } from "./walking-network";

let network: Promise<WalkingNetwork> | undefined;
async function downloadGraph() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 18000);
  try {
    const response = await fetch("/routing/leiden.json", { signal: controller.signal });
    if (!response.ok) throw new Error("Walking network unavailable");
    return new WalkingNetwork(await response.json());
  } finally {
    clearTimeout(timer);
  }
}
export function loadWalkingNetwork() {
  return (network ??= downloadGraph().catch((e) => {
    network = undefined;
    throw e;
  }));
}

export function useWalkingNetwork(enabled = true) {
  const [graph, setGraph] = useState<WalkingNetwork | null>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    void loadWalkingNetwork().then(
      (g) => {
        if (active) setGraph(g);
      },
      () => {
        if (active) setGraph(null);
      },
    );
    return () => {
      active = false;
    };
  }, [enabled, attempt]);
  return {
    graph,
    reload: () => {
      setGraph(undefined);
      retry((a) => a + 1);
    },
  };
}
