"use client";

import { useState } from "react";

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    setStatus("sending");
    try {
      const response = await fetch("https://formsubmit.co/ajax/wk697124@gmail.com", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
          _subject: "New contact message from Global Insight",
        }),
      });
      if (!response.ok) throw new Error("Request failed");
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <main className="gi-public-page min-h-screen bg-[#0f172a] text-white px-6 py-20">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-6xl font-bold mb-10">Contact Us</h1>

        <p className="text-gray-300 text-xl mb-12">
          For business inquiries, collaborations, or news tips,
          feel free to contact Global Insight.
        </p>

        {status === "sent" ? (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-8 text-center">
            <h2 className="text-2xl font-bold text-emerald-300">Message sent</h2>
            <p className="mt-3 text-gray-300">Thank you for reaching out. We will get back to you soon.</p>
            <button
              onClick={() => setStatus("idle")}
              className="mt-6 bg-white text-black px-8 py-3 rounded-xl font-semibold"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <input
              type="text"
              name="name"
              required
              placeholder="Your Name"
              className="w-full bg-[#1e293b] border border-gray-700 rounded-xl px-6 py-4"
            />

            <input
              type="email"
              name="email"
              required
              placeholder="Your Email"
              className="w-full bg-[#1e293b] border border-gray-700 rounded-xl px-6 py-4"
            />

            <textarea
              name="message"
              required
              placeholder="Your Message"
              rows={6}
              className="w-full bg-[#1e293b] border border-gray-700 rounded-xl px-6 py-4"
            ></textarea>

            {status === "error" && (
              <p className="text-red-400 text-sm">
                Something went wrong. Please try again or email us directly at wk697124@gmail.com.
              </p>
            )}

            <button
              type="submit"
              disabled={status === "sending"}
              className="bg-white text-black px-8 py-4 rounded-xl font-semibold disabled:opacity-50"
            >
              {status === "sending" ? "Sending..." : "Send Message"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
