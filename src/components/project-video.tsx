"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import styles from "./project-video.module.css";

export function ProjectVideo({ src, poster, title }: { src: string; poster: string; title: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);
  const [touchControlsVisible, setTouchControlsVisible] = useState(false);

  useEffect(() => {
    if (!touchControlsVisible) return;
    function hideOutside(event: PointerEvent) {
      if (!frameRef.current?.contains(event.target as Node)) setTouchControlsVisible(false);
    }
    document.addEventListener("pointerdown", hideOutside);
    return () => document.removeEventListener("pointerdown", hideOutside);
  }, [touchControlsVisible]);

  function toggleSound() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    // A gesture can start playback when a browser has blocked autoplay.
    if (video.paused) void video.play().catch(() => {});
  }

  return (
    <div
      ref={frameRef}
      className={styles.frame}
      data-controls-visible={touchControlsVisible || undefined}
      onPointerUp={event => {
        if (event.pointerType !== "mouse" && event.target === videoRef.current) {
          setTouchControlsVisible(visible => !visible);
        }
      }}
      onPointerLeave={event => {
        if (event.pointerType === "mouse") setTouchControlsVisible(false);
      }}
    >
      <video
        ref={videoRef}
        className={styles.video}
        src={src}
        poster={poster}
        width={1280}
        height={720}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        controls={false}
        disablePictureInPicture
        aria-label={title}
        onVolumeChange={() => setMuted(videoRef.current?.muted ?? true)}
        onError={() => setFailed(true)}
      >
        <a href={src}>Watch the SIPALA video</a>
      </video>
      {failed ? <div className={styles.fallback}>
        <p>Video unavailable.</p>
        <Button asChild variant="outline"><a href={src}>Open video</a></Button>
      </div> : <div className={styles.controls}>
        <Button type="button" variant="secondary" onClick={toggleSound}>
          {muted ? <VolumeX data-icon="inline-start" aria-hidden="true" /> : <Volume2 data-icon="inline-start" aria-hidden="true" />}
          {muted ? "Enable sound" : "No sound"}
        </Button>
      </div>}
    </div>
  );
}
