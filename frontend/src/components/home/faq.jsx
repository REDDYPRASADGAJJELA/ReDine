
 // ===============================
 // FAQ.jsx
 // ===============================

import { useState } from "react";

export default function FAQ() {
  const faqs = [
    {
      question: "Who can donate food?",
      answer:
        "Anyone can donate safe and surplus food, including restaurants, hotels, event organizers, NGOs, and individuals.",
    },
    {
      question: "How do I request food?",
      answer:
        "Register as a receiver, browse available food donations, and submit your request through the platform.",
    },
    {
      question: "Is ReDine free to use?",
      answer:
        "Yes. ReDine is completely free for both food donors and food receivers.",
    },
    {
      question: "Is my personal information secure?",
      answer:
        "Yes. We prioritize user privacy and securely handle personal information.",
    },
    {
      question: "Can restaurants donate food?",
      answer:
        "Absolutely. Restaurants, hotels, caterers, and event organizers are encouraged to donate surplus food.",
    },
  ];

  const [activeIndex, setActiveIndex] = useState(null);

  const toggleFAQ = (index) => {
    if (activeIndex === index) {
      setActiveIndex(null);
    } else {
      setActiveIndex(index);
    }
  };

  return (
    <section className="py-20 bg-white">
      <div className="max-w-4xl mx-auto px-6">

        {/* Heading */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">
            Frequently Asked Questions
          </h2>

          <p className="mt-3 text-base text-gray-600">
            Everything you need to know about ReDine.
          </p>
        </div>

        {/* FAQ List */}
        <div className="space-y-4">

          {faqs.map((faq, index) => (
            <div
              key={index}
              className="border border-green-100 rounded-xl shadow-sm overflow-hidden"
            >

              <button
                onClick={() => toggleFAQ(index)}
                className="w-full flex justify-between items-center p-5 bg-white hover:bg-green-50 transition"
              >
                <span className="font-medium text-gray-800 text-left text-base">
                  {faq.question}
                </span>

                <span className="text-xl text-green-700">
                  {activeIndex === index ? "−" : "+"}
                </span>
              </button>

              {activeIndex === index && (
                <div className="px-5 pb-5 text-sm text-gray-600 leading-6">
                  {faq.answer}
                </div>
              )}

            </div>
          ))}

        </div>

      </div>
    </section>
  );
}
