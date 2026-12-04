import React, { useState } from "react";
import { QUICK_ASSISTANT_PROMPTS, UI_COPY } from "../data/cambodia";
import type {
  AssistantResponse,
  AssistantSuggestion,
  ItineraryStop,
  LanguageCode,
} from "../types/domner";
import { ArrowRightIcon, CompassSparkIcon } from "./DomnerIcons";

interface AssistantDrawerProps {
  language: LanguageCode;
  open: boolean;
  onToggleOpen: (open: boolean) => void;
  onAddSuggestionToPlan: (stop: Omit<ItineraryStop, "id">) => void;
}

export function AssistantDrawer({
  language,
  open,
  onToggleOpen,
  onAddSuggestionToPlan,
}: AssistantDrawerProps) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AssistantResponse | null>(null);

  const copy = UI_COPY[language];

  const runAssistant = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed) {
      setError("Describe the kind of Cambodia trip you have in mind.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed, language }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          typeof data?.error === "string"
            ? data.error
            : "Could not load travel suggestions right now."
        );
        setResult(null);
      } else {
        setResult(data as AssistantResponse);
      }
    } catch {
      setError("Network error reaching the DOMNER travel assistant.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runAssistant(prompt);
  };

  const handleAdd = (s: AssistantSuggestion) => {
    onAddSuggestionToPlan({
      day: 1,
      destinationId: s.destinationId || "siem-reap",
      title: s.title,
      timeOfDay: "Morning",
      durationHours: 3,
      estimatedCostUsd: Math.max(0, Math.round(s.estimatedUsd || 30)),
      notes: `${s.dayNote} — ${s.reason}`,
    });
  };

  return (
    <>
      {/* Floating launcher positioned clear of mobile bottom bar */}
      <button
        type="button"
        onClick={() => onToggleOpen(true)}
        aria-label="Open travel assistant"
        className="fixed bottom-[68px] right-3 sm:bottom-[68px] sm:right-4 md:bottom-6 md:right-6 z-40 h-10 sm:h-11 px-3 sm:px-4 inline-flex items-center gap-2 rounded-full bg-[#173D2D] text-[#FBF9F5] border border-[#FBF9F5]/25 shadow-lg hover:bg-[#102D21] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <CompassSparkIcon size={17} className="text-[#F2DEC0] shrink-0" />
        <span className="sm:hidden text-xs font-medium">Inspiration?</span>
        <span className="hidden sm:inline text-sm font-medium">
          {copy.assistantTrigger}
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="assistant-drawer-title"
          className="fixed inset-0 z-50 bg-[#0D2118]/55 backdrop-blur-sm flex justify-end"
        >
          <div className="bg-[#FBF9F5] w-full max-w-md h-full shadow-2xl border-l border-[#173D2D]/15 flex flex-col">
            <div className="p-5 bg-[#173D2D] text-[#FBF9F5] flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#F2DEC0]">
                  DOMNER CURATOR
                </p>
                <h2
                  id="assistant-drawer-title"
                  className="font-editorial text-xl font-medium"
                >
                  A little travel inspiration
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onToggleOpen(false)}
                className="h-9 px-3 rounded-md bg-[#FBF9F5]/15 text-xs font-semibold text-[#FBF9F5] hover:bg-[#FBF9F5]/25 cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <p className="text-sm text-[#556159] leading-relaxed">
                Ask for pace ideas, family-friendly routes, or coastal-to-temple
                pairings across Cambodia.
              </p>

              <div className="space-y-2">
                <span className="block text-[11px] font-semibold tracking-[0.12em] uppercase text-[#556159]">
                  Quick starting prompts
                </span>
                <div className="flex flex-col gap-2">
                  {QUICK_ASSISTANT_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => {
                        setPrompt(q);
                        runAssistant(q);
                      }}
                      className="p-3 bg-[#F7F5F0] hover:bg-[#173D2D]/6 border border-[#173D2D]/12 rounded-md text-left text-xs font-medium text-[#173D2D] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span>{q}</span>
                      <ArrowRightIcon size={14} className="shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-2.5">
                <label
                  htmlFor="assistant-query-input"
                  className="block text-xs font-semibold text-[#556159]"
                >
                  Your trip question
                </label>
                <textarea
                  id="assistant-query-input"
                  rows={3}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g., 4 relaxed days in Siem Reap and Kampot with great local food..."
                  className="w-full p-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E]"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-10 rounded-md bg-[#173D2D] text-[#FBF9F5] text-sm font-semibold hover:bg-[#102D21] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {loading ? "Crafting ideas..." : "Get Travel Ideas"}
                </button>
              </form>

              {error && (
                <div
                  role="alert"
                  className="p-4 bg-[#F7F5F0] border border-[#9A3412]/30 rounded-md text-xs text-[#9A3412] leading-relaxed"
                >
                  {error}
                </div>
              )}

              {result && (
                <div className="space-y-4 pt-2 border-t border-[#173D2D]/10">
                  <p className="text-sm text-[#1A241E] leading-relaxed">
                    {result.summary}
                  </p>
                  <div className="space-y-3">
                    {result.suggestions.map((s, idx) => (
                      <div
                        key={`${s.title}-${idx}`}
                        className="p-4 bg-[#F7F5F0] border border-[#173D2D]/12 rounded-md space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-editorial text-base font-medium text-[#173D2D]">
                            {s.title}
                          </h3>
                          <span className="text-xs font-semibold text-[#173D2D] tabular-nums shrink-0">
                            ~${s.estimatedUsd}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-[#556159]">
                          {s.dayNote}
                        </p>
                        <p className="text-xs text-[#1A241E] leading-relaxed">
                          {s.reason}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleAdd(s)}
                          className="h-8 px-3 rounded-md border border-[#173D2D]/25 text-xs font-semibold text-[#173D2D] hover:bg-[#173D2D] hover:text-[#FBF9F5] transition-colors cursor-pointer"
                        >
                          + Add to Trip Plan
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
