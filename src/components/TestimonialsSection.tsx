interface StoryItem {
  quote: string;
  source: string;
  channel: 'whatsapp' | 'instagram';
  messages: Array<{ from: 'them' | 'us'; text: string; time?: string }>;
  noteRotate: number;
  shotRotate: number;
  tapeRotate: number;
}

const STORIES: StoryItem[] = [
  {
    quote:
      "I was ver amazing to this precious gift and now i am waiting for my hubby's reaction",
    source: 'WhatsApp, a birthday gift',
    channel: 'whatsapp',
    messages: [
      { from: 'us', text: 'Your birthday link is ready! Have a lovely celebration.', time: '11:42 pm' },
      {
        from: 'them',
        text: "I was ver amazing to this precious gift and now i am waiting for my hubby's reaction",
        time: '11:44 pm',
      },
      { from: 'them', text: 'The cake and letter part looks so sweet', time: '11:44 pm' },
    ],
    noteRotate: -1.6,
    shotRotate: 2.1,
    tapeRotate: -4,
  },
  {
    quote: 'He really liked it especially the letter part',
    source: 'Instagram DM, 22 July',
    channel: 'instagram',
    messages: [
      { from: 'us', text: 'Hey! Hope the surprise landed well.' },
      { from: 'them', text: 'He really liked it especially the letter part' },
      { from: 'them', text: 'Read it twice on the call!' },
    ],
    noteRotate: 1.4,
    shotRotate: -1.9,
    tapeRotate: 5,
  },
  {
    quote: "Customer care I didn't expect they will do this as soon as possible",
    source: 'WhatsApp, support chat',
    channel: 'whatsapp',
    messages: [
      { from: 'us', text: 'Sent your private link right over — please check and confirm.', time: '9:12 pm' },
      { from: 'them', text: 'Got it! Works perfectly', time: '9:13 pm' },
      {
        from: 'them',
        text: "Customer care I didn't expect they will do this as soon as possible",
        time: '9:13 pm',
      },
    ],
    noteRotate: -1.2,
    shotRotate: 1.8,
    tapeRotate: -3,
  },
  {
    quote: "She really liked the surprise. didn't told her anything before sending it",
    source: 'Instagram DM, 16 June',
    channel: 'instagram',
    messages: [
      {
        from: 'them',
        text: "She really liked the surprise. didn't told her anything before sending it",
      },
      { from: 'them', text: 'She thought it was a normal webpage until the bow opened' },
    ],
    noteRotate: 1.7,
    shotRotate: -1.5,
    tapeRotate: 4,
  },
  {
    quote:
      "Thank you very much for my girlfriend's day. Make it special; she is feeling so special",
    source: 'Instagram DM',
    channel: 'instagram',
    messages: [
      {
        from: 'them',
        text: "Thank you very much for my girlfriend's day. Make it special; she is feeling so special",
      },
      { from: 'us', text: 'So happy to hear that. Wishing you both the best!' },
    ],
    noteRotate: -1.8,
    shotRotate: 2.0,
    tapeRotate: -5,
  },
  {
    quote: 'Thank you for this wonderful website',
    source: 'WhatsApp, a birthday gift',
    channel: 'whatsapp',
    messages: [
      { from: 'them', text: 'Sent the link at 12:00 sharp and she loved every balloon', time: '12:18 am' },
      { from: 'them', text: 'Thank you for this wonderful website', time: '12:18 am' },
    ],
    noteRotate: 1.2,
    shotRotate: -2.0,
    tapeRotate: 3,
  },
];

export function TestimonialsSection() {
  return (
    <section className="bg-[#FFF5F7] px-5 py-12 md:px-12 md:py-20 2xl:px-14 2xl:py-24">
      <div className="mx-auto max-w-[1080px] xl:max-w-[1240px] 2xl:max-w-[1360px]">
        <div className="relative">
          <h2 className="font-display text-[31px] leading-[1.08] font-normal tracking-[-0.01em] text-balance text-[#1A1A2E] md:text-[46px] xl:text-[50px]">
            Messages we got after the gift was opened
          </h2>
          <p className="mt-2.5 max-w-[48ch] text-[16px] text-[#4A4A6A] md:text-[18px]">
            Real chats with customers. Names, numbers and links hidden.
          </p>
        </div>

        <div className="no-scrollbar -mx-5 mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pt-4 pb-3 md:mx-0 md:mt-8 md:grid md:grid-cols-3 md:gap-x-7 md:gap-y-10 md:overflow-visible md:px-0 md:pb-0">
          {STORIES.map((story, idx) => (
            <figure
              key={idx}
              className="m-0 min-w-0 flex-[0_0_78%] snap-start sm:flex-[0_0_54%] md:flex-auto"
            >
              {/* Washi-taped handwritten note */}
              <blockquote
                className="om-paper relative m-0 rounded-[4px] px-4 pt-6 pb-4 font-hand text-[15.5px] leading-[1.4] font-medium text-[#1A1A2E]"
                style={{ transform: `rotate(${story.noteRotate}deg)` }}
              >
                <span
                  aria-hidden="true"
                  className="om-tape"
                  style={{ rotate: `${story.tapeRotate}deg` }}
                />
                &ldquo;{story.quote}&rdquo;
              </blockquote>

              {/* Reconstructed chat screenshot Polaroid */}
              <div
                className="om-pola mx-3 -mt-1.5"
                style={{ transform: `rotate(${story.shotRotate}deg)` }}
                aria-label="Screenshot of the chat, names hidden"
              >
                <div
                  className={`overflow-hidden rounded-[3px] ${
                    story.channel === 'whatsapp'
                      ? 'bg-[#ECE5DD] text-[#111B21]'
                      : 'bg-[#FFFFFF] text-[#1A1A2E] border border-[#EFEFEF]'
                  }`}
                >
                  {/* Masked contact header */}
                  <div
                    className={`flex items-center gap-2 px-2.5 py-2 ${
                      story.channel === 'whatsapp'
                        ? 'bg-[#075E54] text-white'
                        : 'border-b border-[#EFEFEF] bg-white'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-5 w-5 rounded-full ${
                        story.channel === 'whatsapp' ? 'bg-white/30' : 'bg-[#F0DCE3]'
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-20 rounded-full blur-[1px] ${
                        story.channel === 'whatsapp' ? 'bg-white/55' : 'bg-[#1A1A2E]/25'
                      }`}
                    />
                  </div>

                  {/* Chat bubbles */}
                  <div className="flex flex-col gap-1.5 p-2.5 text-[11px] leading-[1.35]">
                    {story.messages.map((m, mIdx) => {
                      const isWhatsApp = story.channel === 'whatsapp';
                      const bubbleClass = isWhatsApp
                        ? m.from === 'them'
                          ? 'self-start bg-white text-[#111B21] rounded-lg rounded-tl-xs shadow-2xs'
                          : 'self-end bg-[#D9FDD3] text-[#111B21] rounded-lg rounded-tr-xs shadow-2xs'
                        : m.from === 'them'
                          ? 'self-start bg-[#F1F1F4] text-[#1A1A2E] rounded-xl rounded-bl-xs'
                          : 'self-end bg-[#E91E63] text-white rounded-xl rounded-br-xs';
                      return (
                        <div key={mIdx} className={`max-w-[88%] px-2.5 py-1.5 ${bubbleClass}`}>
                          <span>{m.text}</span>
                          {m.time && (
                            <span className="mt-0.5 block text-right text-[8.5px] text-[#667781] tabular-nums">
                              {m.time}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <figcaption className="mt-3 text-center text-[12.5px] text-[#666685]">
                {story.source}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
