/**
 * AIAssistantPanel — Slide-in AI Writing Studio sidebar.
 * Gives writers access to 7 AI tools powered by /api/ai/* routes.
 */
"use client";

import { useState, useCallback } from "react";
import {
  Sparkles,
  X,
  Copy,
  Check,
  Loader2,
  Lightbulb,
  PenTool,
  RefreshCw,
  CheckCircle,
  Play,
  FileText,
  MessageSquare,
  ChevronRight,
} from "lucide-react";
import { aiTools } from "@/lib/ai/client";
import { cn } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

type ToolId =
  | "ideas"
  | "titles"
  | "rewrite"
  | "grammar"
  | "continue"
  | "summarize"
  | "feedback";

type Tone = "Formal" | "Casual" | "Poetic" | "Concise";

interface Tool {
  id: ToolId;
  label: string;
  icon: React.ReactNode;
  description: string;
}

interface AIAssistantPanelProps {
  content: string;
  onInsert: (text: string) => void;
  onClose: () => void;
}

// ─── Tool definitions ─────────────────────────────────────────────────────────

const TOOLS: Tool[] = [
  {
    id: "ideas",
    label: "Generate Ideas",
    icon: <Lightbulb className="h-4 w-4" />,
    description: "Brainstorm creative ideas for a topic",
  },
  {
    id: "titles",
    label: "Suggest Titles",
    icon: <PenTool className="h-4 w-4" />,
    description: "Generate compelling titles from your draft",
  },
  {
    id: "rewrite",
    label: "Rewrite Selected",
    icon: <RefreshCw className="h-4 w-4" />,
    description: "Rephrase text in a different tone",
  },
  {
    id: "grammar",
    label: "Fix Grammar",
    icon: <CheckCircle className="h-4 w-4" />,
    description: "Correct grammar and polish writing",
  },
  {
    id: "continue",
    label: "Continue Story",
    icon: <Play className="h-4 w-4" />,
    description: "AI continues from where you left off",
  },
  {
    id: "summarize",
    label: "Summarize",
    icon: <FileText className="h-4 w-4" />,
    description: "Condense your full content into a summary",
  },
  {
    id: "feedback",
    label: "Get Feedback",
    icon: <MessageSquare className="h-4 w-4" />,
    description: "Receive editorial feedback on your draft",
  },
];

const TONES: Tone[] = ["Formal", "Casual", "Poetic", "Concise"];

// ─── Component ────────────────────────────────────────────────────────────────

export default function AIAssistantPanel({
  content,
  onInsert,
  onClose,
}: AIAssistantPanelProps) {
  const [activeTool, setActiveTool] = useState<ToolId | null>(null);
  const [topic, setTopic] = useState("");
  const [customText, setCustomText] = useState("");
  const [tone, setTone] = useState<Tone>("Formal");
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleToolSelect = (id: ToolId) => {
    setActiveTool((prev) => (prev === id ? null : id));
    setResults([]);
    setError(null);
  };

  const handleGenerate = useCallback(async () => {
    if (!activeTool) return;
    setLoading(true);
    setError(null);
    setResults([]);

    try {
      let response;
      switch (activeTool) {
        case "ideas":
          response = await aiTools.generateIdeas(topic || "general topic");
          break;
        case "titles":
          response = await aiTools.generateTitles(content || topic || "untitled");
          break;
        case "rewrite":
          response = await aiTools.rewriteText(
            customText || content.slice(-500),
            tone.toLowerCase()
          );
          break;
        case "grammar":
          response = await aiTools.improveGrammar(customText || content.slice(-500));
          break;
        case "continue":
          response = await aiTools.continueStory(content.slice(-500));
          break;
        case "summarize":
          response = await aiTools.summarizeArticle(content);
          break;
        case "feedback":
          response = await aiTools.provideFeedback(content);
          break;
      }
      setResults(response.results);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "AI service unavailable. Try again later."
      );
    } finally {
      setLoading(false);
    }
  }, [activeTool, content, topic, customText, tone]);

  const handleCopy = async (text: string, index: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const needsTopicInput = activeTool === "ideas";
  const needsTextInput = activeTool === "rewrite" || activeTool === "grammar";
  const needsToneDropdown = activeTool === "rewrite";

  return (
    <div className="fixed right-0 top-0 h-full w-80 bg-white border-l border-gray-200 shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-300">
      {/* ── Header ── */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gradient-to-r from-violet-50 to-purple-50">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 bg-violet-600 rounded-lg">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#1a1a2e]">AI Writing Studio</h2>
            <p className="text-xs text-gray-500">Powered by AI</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          aria-label="Close AI panel"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* ── Scrollable body ── */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {/* Tool buttons */}
        <div className="space-y-1">
          {TOOLS.map((tool) => {
            const isActive = activeTool === tool.id;
            return (
              <div key={tool.id}>
                <button
                  onClick={() => handleToolSelect(tool.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-200 group",
                    isActive
                      ? "bg-violet-600 text-white shadow-md"
                      : "text-gray-700 hover:bg-violet-50 hover:text-violet-700"
                  )}
                >
                  <span
                    className={cn(
                      "flex-shrink-0 p-1.5 rounded-lg transition-colors",
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-gray-100 text-gray-500 group-hover:bg-violet-100 group-hover:text-violet-600"
                    )}
                  >
                    {tool.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-none">{tool.label}</p>
                    <p
                      className={cn(
                        "text-xs mt-0.5 truncate",
                        isActive ? "text-violet-200" : "text-gray-400"
                      )}
                    >
                      {tool.description}
                    </p>
                  </div>
                  <ChevronRight
                    className={cn(
                      "h-3.5 w-3.5 flex-shrink-0 transition-transform",
                      isActive ? "rotate-90 text-white" : "text-gray-300"
                    )}
                  />
                </button>

                {/* Inline form for active tool */}
                {isActive && (
                  <div className="mt-1 mb-2 ml-2 pl-3 border-l-2 border-violet-200 space-y-2">
                    {needsTopicInput && (
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Topic
                        </label>
                        <input
                          type="text"
                          value={topic}
                          onChange={(e) => setTopic(e.target.value)}
                          placeholder="e.g. time travel, lost cities..."
                          className="w-full text-sm px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent placeholder-gray-400"
                        />
                      </div>
                    )}

                    {needsTextInput && (
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Text to process{" "}
                          <span className="text-gray-400">(or uses last 500 chars)</span>
                        </label>
                        <textarea
                          value={customText}
                          onChange={(e) => setCustomText(e.target.value)}
                          placeholder="Paste text here..."
                          rows={3}
                          className="w-full text-sm px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent resize-none placeholder-gray-400"
                        />
                      </div>
                    )}

                    {needsToneDropdown && (
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Tone
                        </label>
                        <select
                          value={tone}
                          onChange={(e) => setTone(e.target.value as Tone)}
                          className="w-full text-sm px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent"
                        >
                          {TONES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {(activeTool === "continue" ||
                      activeTool === "summarize" ||
                      activeTool === "feedback" ||
                      activeTool === "titles") && (
                      <p className="text-xs text-gray-500 italic">
                        {activeTool === "continue"
                          ? "Uses last 500 characters of your content."
                          : activeTool === "titles"
                          ? "Uses your current draft content."
                          : "Uses your full content."}
                      </p>
                    )}

                    <button
                      onClick={handleGenerate}
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-300 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Generating…
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5" />
                          Generate
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* ── Error state ── */}
        {error && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* ── Results panel ── */}
        {results.length > 0 && (
          <div className="mt-3 space-y-2">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-1">
              Results
            </h3>
            {results.map((result, index) => (
              <div
                key={index}
                className="bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-100 rounded-xl p-3 group"
              >
                {results.length > 1 && (
                  <span className="inline-block text-xs font-semibold text-violet-500 mb-1.5 bg-violet-100 px-1.5 py-0.5 rounded-md">
                    {index + 1}
                  </span>
                )}
                <p className="text-sm text-[#1a1a2e] leading-relaxed whitespace-pre-wrap">
                  {result}
                </p>
                <div className="flex items-center gap-2 mt-2 pt-2 border-t border-violet-100">
                  <button
                    onClick={() => handleCopy(result, index)}
                    className="flex items-center gap-1 text-xs text-gray-500 hover:text-violet-600 transition-colors"
                  >
                    {copiedIndex === index ? (
                      <>
                        <Check className="h-3 w-3 text-green-500" />
                        <span className="text-green-500">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => onInsert(result)}
                    className="flex items-center gap-1 text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
                  >
                    <ChevronRight className="h-3 w-3" />
                    Insert
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Footer disclaimer ── */}
      <div className="p-3 border-t border-gray-100 bg-gray-50">
        <p className="text-xs text-gray-400 text-center leading-relaxed">
          AI suggestions may need review. Always verify before publishing.
        </p>
      </div>
    </div>
  );
}
