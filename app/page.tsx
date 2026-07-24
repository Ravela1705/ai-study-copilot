"use client";

import { useState } from "react";

// Types for structured output
interface Flashcard {
  front: string;
  back: string;
}

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

interface StudyData {
  title: string;
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
}

export default function Home() {
  // Input and API State
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [studyData, setStudyData] = useState<StudyData | null>(null);

  // Flashcards Interactive State
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Quiz Interactive State
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);

  // API Call Logic
  const handleGenerate = async () => {
    if (!inputText.trim()) {
      setErrorMessage("Please enter some notes, text, or a topic.");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    setStudyData(null);
    setCardIndex(0);
    setIsFlipped(false);
    setUserAnswers({});
    setShowResults(false);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: inputText }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to generate content.");
      }

      setStudyData(result.data);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-zinc-50 text-zinc-900 font-sans">
      {/* HEADER BAR */}
      <header className="sticky top-0 z-40 bg-white border-b border-zinc-200">
        <div className="max-w-[1920px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🧠</span>
            <h1 className="text-2xl font-extrabold tracking-tighter text-zinc-950">
              AI Study <span className="text-blue-600">Copilot</span>
            </h1>
          </div>
          <p className="text-sm text-zinc-500 hidden md:block">
            Transform your notes into interactive study materials
          </p>
        </div>
      </header>

      {/* DASHBOARD LAYOUT */}
      <main className="max-w-[1920px] mx-auto p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT PANEL: INPUT */}
        <aside className="lg:col-span-4 space-y-6 sticky top-[80px] self-start lg:h-[calc(100vh-112px)] flex flex-col">
          <div className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-lg shadow-zinc-100/30 flex-grow flex flex-col">
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-1">
              <span className="text-blue-600">Step 1:</span> Paste Your Notes
            </h2>
            <p className="text-sm text-zinc-500 mb-5">
              Provide raw text, copy-pasted notes, or an educational topic below.
            </p>

            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="E.g., Summary of photosynthesis or Key dates in the French Revolution..."
              className="flex-grow w-full p-4 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition resize-none bg-zinc-50/50 text-base"
              disabled={loading}
            />

            {errorMessage && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg flex gap-2 items-center">
                <span>⚠️</span> {errorMessage}
              </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="mt-6 w-full flex items-center justify-center gap-2 bg-zinc-950 hover:bg-zinc-800 text-white font-semibold py-4 rounded-xl transition duration-150 disabled:bg-zinc-300 text-base"
            >
              {loading ? (
                <>
                  <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                  Generating Your Study Set...
                </>
              ) : (
                <>Generate Flashcards & Quiz ✨</>
              )}
            </button>
          </div>
        </aside>

        {/* RIGHT PANEL: RESULTS */}
        <section className="lg:col-span-8 space-y-10">
          {!studyData && !loading && !errorMessage && (
            <div className="text-center py-24 flex flex-col items-center gap-6 bg-white rounded-2xl border border-zinc-100">
              <div className="text-7xl">✍️</div>
              <h3 className="text-2xl font-bold text-zinc-950">
                Your Study Materials Will Appear Here
              </h3>
              <p className="text-zinc-600 max-w-md">
                Paste your notes on the left and click &quot;Generate&quot;. We&apos;ll use AI to create custom flashcards and a practice quiz for you.
              </p>
            </div>
          )}

          {loading && (
            <div className="text-center py-24 flex flex-col items-center gap-6 bg-white rounded-2xl border border-zinc-100">
              <span className="animate-spin h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full mb-2" />
              <h3 className="text-2xl font-bold text-zinc-950">
                AI Copilot is Reviewing Your Notes...
              </h3>
              <p className="text-zinc-600">This usually takes 10–20 seconds.</p>
            </div>
          )}

          {studyData && (
            <>
              <div className="flex items-baseline gap-4 border-b border-zinc-200 pb-4">
                <h2 className="text-3xl font-extrabold tracking-tight text-zinc-950">
                  {studyData.title}
                </h2>
                <span className="text-sm px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-medium">
                  AI Generated
                </span>
              </div>

              {/* FLASHCARDS SECTION */}
              {studyData.flashcards.length > 0 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <span>🃏</span> Flashcards
                  </h3>

                  <div className="group h-[280px] w-full [perspective:1000px]">
                    <div
                      onClick={() => setIsFlipped(!isFlipped)}
                      className={`relative h-full w-full rounded-2xl shadow-xl transition-all duration-500 [transform-style:preserve-3d] cursor-pointer border border-zinc-100 hover:shadow-2xl hover:shadow-blue-100/40 hover:border-blue-200 ${
                        isFlipped ? "[transform:rotateY(180deg)]" : ""
                      }`}
                    >
                      {/* Front */}
                      <div className="absolute inset-0 flex flex-col p-8 items-center justify-center bg-white rounded-2xl [backface-visibility:hidden]">
                        <span className="text-xs uppercase tracking-widest text-zinc-400 font-bold mb-5">
                          Click to flip • {cardIndex + 1} of {studyData.flashcards.length}
                        </span>
                        <p className="text-2xl font-semibold text-center text-zinc-950 leading-snug">
                          {studyData.flashcards[cardIndex].front}
                        </p>
                      </div>
                      {/* Back */}
                      <div className="absolute inset-0 flex flex-col p-8 items-center justify-center bg-blue-600 rounded-2xl [transform:rotateY(180deg)] [backface-visibility:hidden]">
                        <span className="text-xs uppercase tracking-widest text-blue-100 font-bold mb-5">
                          ANSWER
                        </span>
                        <p className="text-2xl font-semibold text-center text-white leading-snug">
                          {studyData.flashcards[cardIndex].back}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Navigation Controls */}
                  <div className="flex items-center justify-between gap-4">
                    <button
                      disabled={cardIndex === 0}
                      onClick={() => {
                        setIsFlipped(false);
                        setCardIndex(cardIndex - 1);
                      }}
                      className="px-5 py-2.5 bg-white border border-zinc-200 rounded-xl font-medium text-zinc-700 hover:border-zinc-300 transition disabled:opacity-40"
                    >
                      ← Previous
                    </button>
                    <div className="flex gap-1.5">
                      {studyData.flashcards.map((_, idx) => (
                        <div
                          key={idx}
                          className={`h-2 rounded-full transition-all duration-300 ${
                            idx === cardIndex ? "w-6 bg-blue-600" : "w-2 bg-zinc-200"
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      disabled={cardIndex === studyData.flashcards.length - 1}
                      onClick={() => {
                        setIsFlipped(false);
                        setCardIndex(cardIndex + 1);
                      }}
                      className="px-5 py-2.5 bg-white border border-zinc-200 rounded-xl font-medium text-zinc-700 hover:border-zinc-300 transition disabled:opacity-40"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}

              {/* QUIZ SECTION */}
              {studyData.quiz.length > 0 && (
                <div className="pt-8 border-t border-zinc-200 space-y-6">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <span>📝</span> Practice Quiz
                  </h3>

                  {studyData.quiz.map((q, qIndex) => (
                    <div
                      key={qIndex}
                      className="bg-white border border-zinc-100 p-7 rounded-2xl shadow-sm space-y-5"
                    >
                      <p className="text-lg font-semibold text-zinc-950">
                        {qIndex + 1}. {q.question}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {q.options.map((option, optIdx) => {
                          const isSelected = userAnswers[qIndex] === optIdx;
                          const isCorrect = q.correctAnswerIndex === optIdx;

                          let cardStyle =
                            "border-2 p-4 rounded-xl cursor-pointer transition-all duration-150 flex items-center justify-between ";
                          let icon = (
                            <div className="h-5 w-5 border-2 border-zinc-200 rounded-full" />
                          );

                          if (showResults) {
                            if (isCorrect) {
                              cardStyle += "bg-green-50 border-green-500 text-green-900";
                              icon = <span className="text-green-600">✅</span>;
                            } else if (isSelected) {
                              cardStyle += "bg-red-50 border-red-500 text-red-900";
                              icon = <span className="text-red-600">❌</span>;
                            } else {
                              cardStyle += "border-zinc-100 opacity-60";
                              icon = (
                                <div className="h-5 w-5 border-2 border-zinc-100 rounded-full" />
                              );
                            }
                          } else {
                            if (isSelected) {
                              cardStyle += "border-blue-500 bg-blue-50 shadow-inner";
                              icon = (
                                <div className="h-5 w-5 bg-blue-600 rounded-full flex items-center justify-center">
                                  <div className="h-2 w-2 bg-white rounded-full"></div>
                                </div>
                              );
                            } else {
                              cardStyle +=
                                "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50";
                            }
                          }

                          return (
                            <div
                              key={optIdx}
                              onClick={() =>
                                !showResults &&
                                setUserAnswers({ ...userAnswers, [qIndex]: optIdx })
                              }
                              className={cardStyle}
                            >
                              <span className="font-medium">{option}</span>
                              {icon}
                            </div>
                          );
                        })}
                      </div>

                      {showResults && (
                        <div className="p-5 bg-zinc-50/50 rounded-xl border border-zinc-100 text-zinc-700 text-sm leading-relaxed">
                          💡 <strong>Explanation:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Quiz Buttons */}
                  {!showResults ? (
                    <button
                      onClick={() => setShowResults(true)}
                      disabled={Object.keys(userAnswers).length < studyData.quiz.length}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 rounded-xl transition duration-150 disabled:opacity-40"
                    >
                      Check My Answers
                    </button>
                  ) : (
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        onClick={() => {
                          setShowResults(false);
                          setUserAnswers({});
                        }}
                        className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-semibold py-4 rounded-xl transition"
                      >
                        Reset Quiz
                      </button>
                      <button
                        onClick={() => {
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-xl transition"
                      >
                        Try New Notes
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </main>

      <footer className="mt-12 py-6 border-t border-zinc-200 text-center text-sm text-zinc-500">
        Built as part of the Gemini Educational Assistant Assignment
      </footer>
    </div>
  );
}