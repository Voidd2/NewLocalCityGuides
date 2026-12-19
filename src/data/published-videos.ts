// Add an entry only after the private MP4 and all three subtitle tracks are ready.
// The public manifest contains no playback URLs. See docs/backend-guide.md.
export const publishedVideos: Partial<Record<string, {
  poster: string;
  durationSeconds: number;
  aiImpression: boolean;
}>> = {};
