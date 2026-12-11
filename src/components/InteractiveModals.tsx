import { useEffect, useState } from "react";
import { X, ArrowRight, Volume2, VolumeX } from "lucide-react";
import { CaseStudyItem } from "../data/haloContent";

export function ShowreelModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#02021e]/95 backdrop-blur-lg flex items-center justify-center p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl aspect-video rounded-2xl overflow-hidden bg-black border border-white/15 shadow-2xl"
      >
        <video
          src="https://d3vlq52qrgdnc2.cloudfront.net/UIUX-Showreel.mp4"
          autoPlay
          loop
          controls
          muted={muted}
          playsInline
          className="w-full h-full object-cover"
        />

        <div className="absolute top-4 right-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute showreel" : "Mute showreel"}
            className="w-10 h-10 rounded-full bg-[#02021e]/80 border border-white/25 text-white flex items-center justify-center hover:bg-white hover:text-[#02021e] transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close showreel"
            className="w-10 h-10 rounded-full bg-[#02021e]/80 border border-white/25 text-white flex items-center justify-center hover:bg-white hover:text-[#02021e] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function CaseStudyModal({
  study,
  onClose,
  onStartSimilar,
}: {
  study: CaseStudyItem | null;
  onClose: () => void;
  onStartSimilar: (name: string) => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && study) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [study, onClose]);

  if (!study) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#02021e]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl rounded-2xl bg-[#0a0a2e] border border-white/15 text-white overflow-hidden shadow-2xl my-auto"
      >
        <div className="relative h-56 sm:h-72 overflow-hidden">
          <img src={study.bgImage} alt={study.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a2e] via-[#0a0a2e]/40 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-[#02021e]/80 border border-white/25 text-white flex items-center justify-center hover:bg-white hover:text-[#02021e] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-5 left-6 right-6">
            <div className="text-xs uppercase tracking-wider text-white/75 mb-1">
              {study.tags.join(" · ")} · {study.timeline} · {study.clientLocation}
            </div>
            <h3 className="text-3xl sm:text-4xl font-semibold">{study.name}</h3>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <p className="text-lg text-white/90 leading-relaxed">{study.description}</p>

          <div className="grid grid-cols-3 gap-4 border-y border-white/15 py-5">
            {study.metrics.map((m) => (
              <div key={m.label}>
                <div className="font-serif-italic text-3xl sm:text-4xl text-[#fdc448] tabular-nums">
                  {m.value}
                </div>
                <div className="text-xs text-white/65 mt-1">{m.label}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm leading-relaxed text-white/80">
            <div>
              <div className="text-xs uppercase tracking-wider text-white/50 mb-2">
                The Challenge
              </div>
              <p>{study.challenge}</p>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-white/50 mb-2">
                Our Solution
              </div>
              <p>{study.solution}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
            <div className="text-xs text-white/60">
              Deliverables: {study.deliverables.join(" · ")}
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartSimilar(`${study.name}-style Project`);
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#fdc448] text-[#02021e] text-xs font-semibold uppercase tracking-wider hover:bg-white transition-colors cursor-pointer"
            >
              <span>Start Similar Project</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

