"use client";
import { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Msg = { role: "human" | "ai"; content: string };
const API =
  process.env.NEXT_PUBLIC_CHAT_API_URL ?? "http://localhost:4000/api/v1";

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const message = text.trim();
    if (!message || loading) return;
    const history = messages
      .slice(-10)
      .map((m) => ({ ...m, content: m.content.slice(0, 4000) }));
    setMessages([...messages, { role: "human", content: message }]);
    setText("");
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message);
      setMessages((m) => [...m, { role: "ai", content: json.data.answer }]);
    } catch (err) {
      // fetch() throws TypeError when the server is unreachable or CORS blocks it
      setError(
        err instanceof TypeError
          ? `Cannot reach the chat server (${API}). Is the backend running?`
          : err instanceof Error && err.message
            ? err.message
            : "Something went wrong",
      );
      setMessages(messages);
      setText(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      {open && (
        <div className="flex h-[26rem] w-[calc(100vw-2rem)] max-w-sm flex-col rounded-lg border bg-card shadow-lg">
          <p className="border-b p-3 font-semibold">Job Assistant</p>
          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
            {!messages.length && (
              <p className="text-muted-foreground">
                Ask me about jobs, e.g. “remote React jobs”.
              </p>
            )}
            {messages.map((m, i) => (
              <p
                key={i}
                className={`whitespace-pre-wrap break-words rounded-lg px-3 py-2 ${m.role === "human" ? "ml-8 bg-primary text-primary-foreground" : "mr-8 bg-muted"}`}
              >
                {m.content}
              </p>
            ))}
            {loading && <p className="text-muted-foreground">Thinking...</p>}
            {error && <p className="text-destructive">{error}</p>}
          </div>
          <form onSubmit={send} className="flex gap-2 border-t p-3">
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={1000}
              placeholder="Type a message"
            />
            <Button disabled={loading}>Send</Button>
          </form>
        </div>
      )}
      <Button
        size="icon"
        aria-label="Toggle chat"
        onClick={() => setOpen(!open)}
      >
        {open ? (
          <X className="h-5 w-5" />
        ) : (
          <MessageCircle className="h-5 w-5" />
        )}
      </Button>
    </div>
  );
}
