'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MessageCircle, Send, X } from 'lucide-react';

const QUESTIONS = [
  'What suits a living room with cream walls?',
  'Show me wall clocks under ₹3000',
  'Recommend black decor for a bedroom',
];

export default function DecorAssistant() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hello! Tell me your room, wall colour or budget and I’ll help you find suitable Time OK products.' },
  ]);
  const [loading, setLoading] = useState(false);

  async function send(text) {
    const value = (text || message).trim();
    if (!value || loading) return;
    setMessages((items) => [...items, { role: 'user', text: value }]);
    setMessage('');
    setLoading(true);
    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: value }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to answer right now.');
      setMessages((items) => [...items, {
        role: 'assistant',
        text: data.answer,
        recommendations: data.recommendations || [],
        source: data.source,
      }]);
    } catch (err) {
      setMessages((items) => [...items, { role: 'assistant', text: err.message }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {!open && (
        <button type="button" onClick={() => setOpen(true)} className="fixed bottom-24 right-4 z-40 flex items-center gap-2 rounded-full bg-charcoal px-4 py-3 text-xs uppercase tracking-wider text-ivory shadow-xl sm:right-6" aria-label="Open Time OK Decor Assistant">
          <MessageCircle size={17} /> Decor Assistant
        </button>
      )}
      {open && (
        <section aria-label="Time OK Decor Assistant" className="fixed bottom-4 right-4 z-50 flex h-[min(620px,calc(100vh-2rem))] w-[calc(100%-2rem)] max-w-sm flex-col border border-sand bg-ivory shadow-2xl sm:right-6">
          <header className="flex items-center justify-between border-b border-sand px-4 py-3">
            <div>
              <p className="text-sm font-medium">Time OK Decor Assistant</p>
              <p className="text-[0.65rem] uppercase tracking-wider text-charcoal-soft">Catalogue guidance</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant" className="p-2"><X size={18} /></button>
          </header>
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.map((item, index) => (
              <div key={index} className={`max-w-[88%] px-4 py-3 text-sm leading-relaxed ${item.role === 'user' ? 'ml-auto bg-charcoal text-ivory' : 'border border-sand bg-white'}`}>
                <p>{item.text}</p>
                {item.recommendations?.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {item.recommendations.map((product) => (
                      <li key={product.id}>
                        <Link href={`/products/${product.slug}`} className="block border-t border-sand pt-2 text-bronze hover:text-bronze-dark">
                          {product.name}<span className="mt-1 block text-xs text-charcoal-soft">{product.reason}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            {loading && <p className="border border-sand bg-white px-4 py-3 text-sm text-charcoal-soft">Finding suitable products…</p>}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2">
                {QUESTIONS.map((question) => (
                  <button type="button" key={question} onClick={() => send(question)} className="border border-sand bg-white px-3 py-2 text-left text-xs hover:border-bronze">
                    {question}
                  </button>
                ))}
              </div>
            )}
          </div>
          <form onSubmit={(event) => { event.preventDefault(); send(); }} className="flex gap-2 border-t border-sand p-3">
            <input value={message} onChange={(event) => setMessage(event.target.value)} aria-label="Ask the decor assistant" placeholder="Ask about decor…" className="input min-w-0" />
            <button type="submit" disabled={loading} aria-label="Send message" className="btn-primary px-4"><Send size={16} /></button>
          </form>
        </section>
      )}
    </>
  );
}
