export default function HomeFaqs({ faqs }) {
  if (!faqs.length) return null;
  return (
    <section aria-labelledby="home-faq-title" className="section bg-cream">
      <div className="container-x">
        <p className="eyebrow">Good to know</p>
        <h2 id="home-faq-title" className="section-title">Frequently asked questions</h2>
        <div className="mt-8 divide-y divide-sand border-y border-sand">
          {faqs.map((faq) => (
            <details key={faq._id} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 font-serif text-lg marker:hidden">
                {faq.question}
                <span aria-hidden="true" className="text-bronze transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-3xl whitespace-pre-line text-sm leading-7 text-charcoal-soft">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
