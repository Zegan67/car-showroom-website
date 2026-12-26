"use client";

import { useState } from "react";
import { Bot, Box, Send, Sparkles, X } from "lucide-react";
import type { CarItem } from "@/types/car";
import { formatInrShort } from "@/lib/format-inr";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  suggestedCars?: CarItem[];
  mode?: string;
}

interface CarAiAssistantProps {
  selectedCity: string;
  hasCompareBar?: boolean;
  onInspect3D: (car: CarItem) => void;
  onOpenSpecs: (car: CarItem) => void;
}

const STARTER_PROMPTS = [
  "Compare Audi Q3 vs Jeep Wrangler",
  "Which EV has the best range?",
  "On-road price of BMW M2?",
  "Monthly EMI for Mercedes G63?"
];

export default function CarAiAssistant({
  selectedCity,
  hasCompareBar = false,
  onInspect3D,
  onOpenSpecs
}: CarAiAssistantProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: `Hi! I'm Apex Car AI. Ask me anything about car prices in ${selectedCity}, EV range, comparisons, safety ratings, or monthly EMI.`
    }
  ]);

  async function askQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, city: selectedCity })
      });

      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: "assistant",
            text: data.error || "Sorry, I couldn't answer that right now."
          }
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: data.reply,
          suggestedCars: Array.isArray(data.suggestedCars) ? data.suggestedCars : [],
          mode: data.mode
        }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text: "Network error reaching Apex Car AI. Please try again."
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    askQuestion(input);
  }

  return (
    <div
      className="ai-widget-root"
      style={hasCompareBar ? { bottom: "5.25rem" } : undefined}
    >
      {open && (
        <section className="ai-panel" aria-label="Apex Car AI Advisor">
          <div className="ai-panel-header">
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span className="ai-avatar">
                <Bot size={16} />
              </span>
              <div>
                <strong>Apex Car AI</strong>
                <span>{selectedCity} Advisor</span>
              </div>
            </div>
            <button
              type="button"
              className="ai-close-btn"
              aria-label="Close AI Advisor"
              onClick={() => setOpen(false)}
            >
              <X size={18} />
            </button>
          </div>

          <div className="ai-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`ai-msg ${msg.role}`}>
                <div className="ai-bubble">{msg.text}</div>

                {msg.suggestedCars && msg.suggestedCars.length > 0 && (
                  <div className="ai-car-suggestions">
                    {msg.suggestedCars.map((car) => (
                      <div key={car.id} className="ai-car-mini">
                        <div>
                          <strong>{car.name}</strong>
                          <span>
                            {formatInrShort(car.price)} &bull; {car.horsepower} BHP
                          </span>
                        </div>
                        <div className="ai-car-mini-actions">
                          <button
                            type="button"
                            className="pill-btn"
                            onClick={() => {
                              onOpenSpecs(car);
                              setOpen(false);
                            }}
                          >
                            Specs
                          </button>
                          <button
                            type="button"
                            className="pill-btn active"
                            onClick={() => {
                              onInspect3D(car);
                              setOpen(false);
                            }}
                          >
                            <Box size={11} /> 3D
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="ai-msg assistant">
                <div className="ai-bubble">Thinking about the best car options...</div>
              </div>
            )}
          </div>

          <div className="ai-starters">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="ai-starter-chip"
                onClick={() => askQuestion(prompt)}
                disabled={loading}
              >
                {prompt}
              </button>
            ))}
          </div>

          <form className="ai-input-row" onSubmit={handleSubmit}>
            <label htmlFor="aiCarInput" className="sr-only">
              Ask Car AI
            </label>
            <input
              id="aiCarInput"
              type="text"
              className="input-control"
              placeholder="Ask about mileage, price, EV, Creta..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              aria-label="Send message"
              disabled={loading || !input.trim()}
            >
              <Send size={15} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="ai-fab"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
      >
        <Sparkles size={17} />
        <span>{open ? "Close Car AI" : "Ask Car AI"}</span>
      </button>
    </div>
  );
}
