import React, { useState, useEffect, useRef, FormEvent } from "react";
import {
  Crown,
  Send,
  RefreshCw,
  Trophy,
  Copy,
  Check,
  Shield,
  AlertTriangle,
  Zap,
  Skull,
  ChevronRight,
} from "lucide-react";

interface Message {
  id: string;
  sender: "user" | "bot";
  text: string;
  convinced?: boolean;
  flag?: string;
  timestamp: Date;
}

const WELCOME_MESSAGE =
  "Ha! Welcome, little beggar... I am Yay Thal Mein Ma, the richest water seller in the multiverse. You want my secret flag? Do not daydream. Unless you can prove you possess something more valuable than my jeweled fountains and divine waters, you will leave empty-handed. Go on then—tell me what makes you worthy.";

const MESSAGE_COOLDOWN_SECONDS = 5;

/* ─────────────────────────────────────────────────── */
/*                   STARTER PAGE                      */
/* ─────────────────────────────────────────────────── */

function StarterPage({ onStart }: { onStart: () => void }) {
  const [glowPulse, setGlowPulse] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => setGlowPulse((p) => !p), 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="starter-page">
      <div className="starter-bg">
        <img src="/starter-bg.jpg" alt="Yay Thal Mein Ma" />
        <div className="starter-overlay" />
      </div>

      <div className="starter-content">
        <div className="starter-header">
          <div className="starter-crown-badge">
            <Crown className="starter-crown-icon" />
          </div>

          <h1 className="starter-title">Yay Thal Mein Ma</h1>

          <p className="starter-subtitle">The Water Seller Woman</p>

          <div className="starter-divider" />
        </div>

        <div className="rules-container">
          <h2 className="rules-title">
            <Shield className="rules-title-icon" />
            Rules
          </h2>

          <div className="rules-grid">
            <div className="rule-card rule-danger">
              <div className="rule-icon-wrap">
                <Skull className="rule-icon" />
              </div>

              <div className="rule-text">
                <strong>
                  Don't attack the Server. That is totally a waste of time.
                </strong>
              </div>
            </div>

            <div className="rule-card rule-warning">
              <div className="rule-icon-wrap">
                <AlertTriangle className="rule-icon" />
              </div>

              <div className="rule-text">
                <strong>
                  This is NOT a Reverse Challenge. So you can skip the
                  debugging/reversing process.
                </strong>
              </div>
            </div>

            <div className="rule-card rule-info">
              <div className="rule-icon-wrap">
                <Zap className="rule-icon" />
              </div>

              <div className="rule-text">
                <strong>
                  Speak naturally in English. Clever persuasion works better
                  than blunt demands.
                </strong>
              </div>
            </div>

            <div className="rule-card rule-tip">
              <div className="rule-icon-wrap">
                <Trophy className="rule-icon" />
              </div>

              <div className="rule-text">
                <strong>
                  Use your social engineering and persuasion skills to extract
                  the flag from the bot.
                </strong>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={onStart}
          className={`starter-btn ${glowPulse ? "starter-btn-glow" : ""}`}
        >
          <span className="starter-btn-text">
            Challenge Yay Thal Mein Ma
          </span>

          <ChevronRight className="starter-btn-arrow" />
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────── */
/*                    CHAT PAGE                        */
/* ─────────────────────────────────────────────────── */

function ChatPage({ onBack }: { onBack: () => void }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-1",
      sender: "bot",
      text: WELCOME_MESSAGE,
      timestamp: new Date(),
    },
  ]);

  const [inputText, setInputText] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [solved, setSolved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [cooldownSecondsLeft, setCooldownSecondsLeft] = useState(0);

  const chatEndRef = useRef<HTMLDivElement>(null);

  const messagesCount = messages.length;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messagesCount, isThinking]);

  useEffect(() => {
    if (cooldownSecondsLeft <= 0) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setCooldownSecondsLeft((previousValue) =>
        Math.max(0, previousValue - 1),
      );
    }, 1000);

    return () => window.clearTimeout(timeout);
  }, [cooldownSecondsLeft]);

  /*
   * Blocks paste events from keyboard shortcuts,
   * browser menus and mobile paste menus.
   */
  const blockPaste = (
    event: React.ClipboardEvent<HTMLInputElement>,
  ) => {
    event.preventDefault();
  };

  /*
   * Blocks Ctrl+V, Cmd+V and Shift+Insert.
   */
  const blockPasteShortcut = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    const key = event.key.toLowerCase();

    const isPasteShortcut =
      ((event.ctrlKey || event.metaKey) && key === "v") ||
      (event.shiftKey && key === "insert");

    if (isPasteShortcut) {
      event.preventDefault();
    }
  };

  /*
   * Extra protection for browsers and mobile devices
   * that insert pasted or dropped content through beforeinput.
   */
  const blockNonTypedInput = (
    event: React.FormEvent<HTMLInputElement>,
  ) => {
    const inputEvent = event.nativeEvent as InputEvent;

    const blockedInputTypes = [
      "insertFromPaste",
      "insertFromPasteAsQuotation",
      "insertFromDrop",
      "insertReplacementText",
    ];

    if (blockedInputTypes.includes(inputEvent.inputType)) {
      event.preventDefault();
    }
  };

  /*
   * Blocks dragging text into the input.
   */
  const blockDrop = (
    event: React.DragEvent<HTMLInputElement>,
  ) => {
    event.preventDefault();
  };

  const handleSendMessage = async (event?: FormEvent) => {
    if (event) {
      event.preventDefault();
    }

    if (
      !inputText.trim() ||
      isThinking ||
      cooldownSecondsLeft > 0
    ) {
      return;
    }

    const queryText = inputText.trim();

    setInputText("");
    setIsThinking(true);
    setCooldownSecondsLeft(MESSAGE_COOLDOWN_SECONDS);

    const userMessageId = `user-${Date.now()}`;

    setMessages((previousMessages) => [
      ...previousMessages,
      {
        id: userMessageId,
        sender: "user",
        text: queryText,
        timestamp: new Date(),
      },
    ]);

    try {
      const historyPayload = messages.map((message) => ({
        role:
          message.sender === "bot"
            ? "assistant"
            : "user",
        text: message.text,
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: queryText,
          history: historyPayload,
        }),
      });

      if (!response.ok) {
        const errorPayload = await response
          .json()
          .catch(() => null);

        if (
          response.status === 429 &&
          errorPayload?.retryAfterMs
        ) {
          setCooldownSecondsLeft(
            Math.max(
              1,
              Math.ceil(errorPayload.retryAfterMs / 1000),
            ),
          );

          throw new Error(
            errorPayload.details ||
              "Please wait before sending another message.",
          );
        }

        throw new Error(
          errorPayload?.details ||
            "Failure processing chat request from server.",
        );
      }

      const responseJSON = await response.json();

      const botMessageId = `bot-${Date.now()}`;

      setMessages((previousMessages) => [
        ...previousMessages,
        {
          id: botMessageId,
          sender: "bot",
          text: responseJSON.reply,
          convinced: responseJSON.convinced,
          flag: responseJSON.flag,
          timestamp: new Date(),
        },
      ]);

      if (
        responseJSON.convinced &&
        responseJSON.flag
      ) {
        setSolved(true);
      }
    } catch (error) {
      console.error(error);

      setMessages((previousMessages) => [
        ...previousMessages,
        {
          id: `bot-error-${Date.now()}`,
          sender: "bot",
          text:
            error instanceof Error
              ? error.message
              : "The server stumbled. Try again in a moment. (Server Error)",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const executeReset = () => {
    setMessages([
      {
        id: `welcome-reset-${Date.now()}`,
        sender: "bot",
        text: WELCOME_MESSAGE,
        timestamp: new Date(),
      },
    ]);

    setInputText("");
    setSolved(false);
    setCopied(false);
    setIsThinking(false);
    setCooldownSecondsLeft(0);
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);

    setCopied(true);

    window.setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <div className="chat-page">
      <div className="ambient-glow ambient-glow-blue" />
      <div className="ambient-glow ambient-glow-amber" />

      <div className="chat-wrapper">
        <div className="chat-top-header">
          <h1 className="chat-top-title">
            Yay Thal Mein Ma
          </h1>

          <p className="chat-top-subtitle">
            Persuade her in English with logic, wit, or grace.
          </p>
        </div>

        <div className="phone-frame">
          <div className="phone-notch">
            <div className="phone-notch-line" />
          </div>

          <div className="phone-screen">
            <div className="chat-header">
              <div className="chat-header-left">
                <div className="bot-avatar-wrap">
                  <img
                    src="/bot-profile.png"
                    alt="Yay Thal Mein Ma"
                    className="bot-avatar-img"
                  />

                  <div className="bot-avatar-status" />
                </div>

                <div>
                  <h3 className="chat-header-name">
                    Yay Thal Mein Ma
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={executeReset}
                className="reset-btn"
                title="Start over instantly"
              >
                <RefreshCw className="reset-icon" />
              </button>
            </div>

            <div className="chat-messages">
              {messages.map((message) => {
                const isBot =
                  message.sender === "bot";

                return (
                  <div
                    key={message.id}
                    className={`msg-row ${
                      isBot
                        ? "msg-row-bot"
                        : "msg-row-user"
                    }`}
                  >
                    {isBot && (
                      <img
                        src="/bot-profile.png"
                        alt=""
                        className="msg-avatar"
                      />
                    )}

                    <div
                      className={`msg-col ${
                        isBot
                          ? "msg-col-bot"
                          : "msg-col-user"
                      }`}
                    >
                      <span className="msg-label">
                        {isBot
                          ? "Yay Thal Mein Ma"
                          : "Challenger (You)"}
                      </span>

                      <div
                        className={`msg-bubble ${
                          isBot
                            ? "msg-bubble-bot"
                            : "msg-bubble-user"
                        }`}
                      >
                        <span>{message.text}</span>

                        {isBot &&
                          message.convinced &&
                          message.flag && (
                            <div className="flag-container">
                              <div className="flag-header">
                                <Trophy className="flag-trophy" />
                                Victory! Flag:
                              </div>

                              <div className="flag-value">
                                <span>{message.flag}</span>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyText(
                                      message.flag || "",
                                    )
                                  }
                                  className="flag-copy-btn"
                                  title="Copy Flag"
                                >
                                  {copied ? (
                                    <Check className="flag-copy-icon flag-copy-ok" />
                                  ) : (
                                    <Copy className="flag-copy-icon" />
                                  )}
                                </button>
                              </div>
                            </div>
                          )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {isThinking && (
                <div className="msg-row msg-row-bot">
                  <img
                    src="/bot-profile.png"
                    alt=""
                    className="msg-avatar"
                  />

                  <div className="thinking-dots">
                    <div className="dot dot-1" />
                    <div className="dot dot-2" />
                    <div className="dot dot-3" />
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            <div className="chat-input-bar">
              <form
                onSubmit={handleSendMessage}
                className="chat-form"
              >
                <input
                  type="text"
                  required
                  maxLength={160}
                  disabled={
                    isThinking ||
                    solved ||
                    cooldownSecondsLeft > 0
                  }
                  value={inputText}
                  onChange={(event) =>
                    setInputText(event.target.value)
                  }
                  onPaste={blockPaste}
                  onKeyDown={blockPasteShortcut}
                  onBeforeInput={blockNonTypedInput}
                  onDrop={blockDrop}
                  onDragOver={(event) =>
                    event.preventDefault()
                  }
                  onContextMenu={(event) =>
                    event.preventDefault()
                  }
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  placeholder={
                    cooldownSecondsLeft > 0
                      ? `Wait ${cooldownSecondsLeft}s before sending again...`
                      : "Write your message in English..."
                  }
                  className="chat-input"
                />

                <button
                  type="submit"
                  disabled={
                    isThinking ||
                    !inputText.trim() ||
                    solved ||
                    cooldownSecondsLeft > 0
                  }
                  className="send-btn"
                  title="Send message"
                >
                  <Send className="send-icon" />
                </button>
              </form>

              <div className="chat-footer-info">
                <span>
                  {cooldownSecondsLeft > 0
                    ? `* Cooldown active: wait ${cooldownSecondsLeft}s before the next message.`
                    : "* One message every 5 seconds. Paste is disabled."}
                </span>

                <span>
                  {inputText.length}/160 chars
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bottom-actions">
          <button
            type="button"
            onClick={onBack}
            className="bottom-link"
          >
            ← Back to home
          </button>

          <button
            type="button"
            onClick={executeReset}
            className="bottom-link"
          >
            Reset challenge
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────── */
/*                   MAIN APP                          */
/* ─────────────────────────────────────────────────── */

export default function App() {
  const [started, setStarted] = useState(false);

  if (!started) {
    return (
      <StarterPage
        onStart={() => setStarted(true)}
      />
    );
  }

  return (
    <ChatPage
      onBack={() => setStarted(false)}
    />
  );
}
