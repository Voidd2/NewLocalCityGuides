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

export function watchWalkingNetwork(publish: (graph: WalkingNetwork | null) => void) {
  let active = true;
  let loading = false;
  let queued = false;

  function load() {
    loading = true;
    queued = false;
    void loadWalkingNetwork().then(
      graph => {
        if (!active) return;
        stop();
        publish(graph);
      },
      () => {
        if (!active) return;
        loading = false;
        if (queued && !document.hidden) load();
        else publish(null);
      },
    );
  }

  // A phone can reconnect before the suspended request reports its failure.
  function retry() {
    if (document.hidden) return;
    if (loading) queued = true;
    else load();
  }
  function restore(event: PageTransitionEvent) {
    if (event.persisted) retry();
  }
  function stop() {
    active = false;
    window.removeEventListener("online", retry);
    window.removeEventListener("pageshow", restore);
    document.removeEventListener("visibilitychange", retry);
  }
  window.addEventListener("online", retry);
  window.addEventListener("pageshow", restore);
  document.addEventListener("visibilitychange", retry);
  load();
  return stop;
}

export function useWalkingNetwork(enabled = true) {
  const [graph, setGraph] = useState<WalkingNetwork | null>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    return watchWalkingNetwork(setGraph);
  }, [enabled, attempt]);
  return {
    graph,
    reload: () => {
      setGraph(undefined);
      retry((a) => a + 1);
    },
  };
}
