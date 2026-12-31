import { useState } from 'react';
import { Heart, Mail, RotateCcw } from 'lucide-react';
import { useInView } from '../hooks/useReveal';
import { romanticAudio } from '../utils/audio';

const HINDI_LETTER_PARAGRAPHS = [
  'मेरी प्यारी शुनाआ पाखी,',
  'पता नहीं ये ख़त पढ़ते वक्त आपके चेहरे पर कैसी मुस्कान या कैसा ख़याल होगा, और न ही मैं इस बात की कोई उम्मीद रखता हूँ कि आप इसे पढ़कर कुछ कहेंगी। बस नए साल के आने से पहले, दिल के किसी कोने में बहुत दिनों से ठहरी कुछ बातें आज पूरे सच्चे मन से कागज़ पर उतार देना चाहता था।',
  'जो कुछ भी हमारे बीच हुआ, जो ग़लतफ़हमियाँ पैदा हुईं, और जिन बातों ने शायद आपको तकलीफ़ या निराशा दी — उन सबका मुझे दिल से बेहद अफ़सोस है। कई बार हालात ऐसे बन जाते हैं कि सच्चाई कहीं पीछे रह जाती है और किसी और की बातों या अधूरी समझ की वजह से रिश्ते भारी पड़ने लगते हैं। काश उस वक़्त मैं ख़ुद को, अपनी नीयत को और अपनी बात को और बेहतर तरीके से समझा पाता।',
  'मैं ये ख़त किसी को ग़लत साबित करने, किसी पर इल्ज़ाम लगाने या आपको किसी बात के लिए दोषी महसूस कराने के लिए नहीं लिख रहा। मैं बस इतना कहना चाहता हूँ कि मेरा इरादा कभी भी आपको चोट पहुँचाने का नहीं था। आपकी भावनाएँ मेरे लिए हमेशा मायने रखती हैं, और अगर जाने-अनजाने मेरी किसी बात या ग़लती से आपका दिल दुखा हो, तो दिल से माफ़ी माँगता हूँ।',
  'आज जब एक नया साल दरवाज़े पर खड़ा है, मैंने ख़ुद से एक शांत-सा वादा किया है। मैं अपनी ज़िंदगी को सँवारने, अपने सपनों और अपने करियर पर पूरी ईमानदारी से मेहनत करने, और ख़ुद को एक बेहतर, ज़िम्मेदार और मज़बूत इंसान बनाने में जुटा हूँ। जिस दिन मैं अपने पैरों पर खड़ा हो जाऊँगा और अपने काम को अपनी बातों से बड़ा साबित कर पाऊँगा, उस दिन नए हौसले और साफ़ दिल के साथ फिर आपके सामने आऊँगा।',
  'तब तक मैं आपसे किसी इंतज़ार, किसी जवाब या किसी वादे की माँग नहीं करता। आप जहाँ रहें, जैसी रहें — बस सुकून से रहें, ख़ुश रहें और अपना बहुत सारा ख़याल रखें। आपकी ज़िंदगी का हर आने वाला साल रोशनी, मुस्कान और कामयाबी से भरा रहे।',
];

export function LoveLetterSection() {
  const { ref, isVisible } = useInView(0.18);
  const [isOpen, setIsOpen] = useState(false);
  const [animKey, setAnimKey] = useState(0);

  const handleOpen = () => {
    romanticAudio.playChime('letter');
    setIsOpen(true);
    setAnimKey((k) => k + 1);
  };

  const handleReplay = () => {
    setIsOpen(false);
    window.setTimeout(() => {
      romanticAudio.playChime('letter');
      setIsOpen(true);
      setAnimKey((k) => k + 1);
    }, 320);
  };

  return (
    <section
      id="letter"
      ref={ref}
      className={`reveal-section ${isVisible ? 'is-visible' : ''} relative py-24 sm:py-32 px-5 sm:px-8`}
    >
      <div className="hairline-gold w-full max-w-2xl mx-auto mb-20 opacity-50" />

      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-xs tracking-[0.26em] uppercase text-[#e6c88a]/80 mb-4">
            Chapter V · Handwritten Note
          </p>
          <h2 className="font-serif text-[clamp(2rem,5vw,3.45rem)] leading-[1.12] font-medium gold-text-gradient text-balance mb-4">
            A Personal Letter for You
          </h2>
          <p className="text-sm sm:text-[15px] text-[#c9bfb0]/85 max-w-md mx-auto">
            Sealed quietly for the end of this year. Tap below whenever you feel ready to read it.
          </p>
        </div>

        {/* Envelope / Unfolding letter container */}
        <div className="relative flex flex-col items-center">
          {/* Ambient golden halo behind the letter */}
          <div
            aria-hidden="true"
            className={`absolute -inset-6 rounded-[40px] bg-radial from-[#e6c88a]/18 via-[#e5a4b2]/8 to-transparent blur-2xl transition-opacity duration-1000 pointer-events-none ${
              isOpen ? 'opacity-100' : 'opacity-40'
            }`}
          />

          {!isOpen ? (
            <div className="relative w-full max-w-md perspective-1200">
              <div className="relative rounded-2xl border border-[#e6c88a]/35 bg-gradient-to-br from-[#131a30] via-[#0d1224] to-[#0a0f1f] shadow-[0_32px_70px_-24px_rgba(0,0,0,0.85)] overflow-hidden aspect-[4/3] flex flex-col items-center justify-center px-6 text-center">
                {/* Envelope triangular flap lines */}
                <svg
                  viewBox="0 0 400 300"
                  className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M0 0 L200 158 L400 0"
                    fill="rgba(230,200,138,0.06)"
                    stroke="rgba(230,200,138,0.42)"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M0 300 L155 155 M400 300 L245 155"
                    stroke="rgba(230,200,138,0.22)"
                    strokeWidth="1"
                  />
                </svg>

                {/* Wax seal emblem */}
                <div className="relative z-10 w-16 h-16 rounded-full bg-gradient-to-br from-[#9e4756] via-[#7f3241] to-[#5e212e] border border-[#e6c88a]/50 shadow-[0_8px_24px_rgba(0,0,0,0.55)] flex items-center justify-center mb-5 mt-8">
                  <Heart className="w-6 h-6 text-[#f6efe2] fill-[#f6efe2]/25" strokeWidth={1.4} />
                </div>

                <p className="relative z-10 font-serif italic text-xl text-[#f6efe2] mb-1">
                  For Shunaaa Pakhiiii
                </p>
                <p className="relative z-10 text-[11px] tracking-[0.2em] uppercase text-[#c9bfb0]/75 mb-7">
                  With warmth · New Year&rsquo;s Eve
                </p>

                <button
                  type="button"
                  onClick={handleOpen}
                  className="relative z-10 cta-shimmer overflow-hidden gold-cta-glow min-h-[48px] px-7 py-3 rounded-full bg-gradient-to-r from-[#d8b46d] via-[#ebd197] to-[#d8b46d] text-[#17120b] text-xs font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-2 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88a]"
                >
                  <Mail className="w-4 h-4" />
                  <span>Open My Letter</span>
                </button>
              </div>
            </div>
          ) : (
            <div key={animKey} className="relative w-full max-w-2xl animate-reveal-up">
              <article
                className="paper-texture relative rounded-2xl sm:rounded-3xl px-6 py-10 sm:px-14 sm:py-14 text-[#2c2119] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.8),0_0_50px_-15px_rgba(230,200,138,0.28)] border border-[#d6c29d]"
                style={{
                  boxShadow:
                    '0 32px 90px -20px rgba(0, 0, 0, 0.8), 0 0 60px -15px rgba(230, 200, 138, 0.3), inset 0 0 40px rgba(180, 148, 96, 0.14)',
                }}
              >
                {/* Delicate inner frame border */}
                <div
                  aria-hidden="true"
                  className="absolute inset-3 sm:inset-4 rounded-xl border border-[#b89a68]/25 pointer-events-none"
                />

                {/* Top date line */}
                <div className="relative z-10 flex items-center justify-between text-[11px] sm:text-xs tracking-[0.14em] text-[#7a6144] mb-8 pb-4 border-b border-[#b89a68]/25">
                  <span>31 दिसंबर 2026</span>
                  <span>दिल से लिखा हुआ</span>
                </div>

                {/* Hindi handwritten letter body */}
                <div
                  lang="hi"
                  className="relative z-10 space-y-5 sm:space-y-6 text-[17.5px] sm:text-[19.5px] leading-[1.95] text-[#2b1f16]"
                  style={{ fontFamily: 'var(--font-hand)' }}
                >
                  {HINDI_LETTER_PARAGRAPHS.map((para, idx) => (
                    <p
                      key={idx}
                      className={idx === 0 ? 'text-[22px] sm:text-[25px] font-bold text-[#4a2b2b]' : ''}
                    >
                      {para}
                    </p>
                  ))}

                  <div className="pt-6 text-right">
                    <p className="text-[19px] sm:text-[21px] font-bold text-[#4a2b2b]">
                      नया साल बहुत-बहुत मुबारक हो, शुनाआ पाखी।
                    </p>
                    <p className="mt-1 text-[16px] sm:text-[18px] text-[#6d533a]">
                      — हमेशा आपकी ख़ुशी चाहने वाला एक इंसान
                    </p>
                  </div>
                </div>
              </article>

              {/* Controls below unfolded letter */}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={handleReplay}
                  className="min-h-[42px] px-5 rounded-full border border-[#e6c88a]/30 bg-[#0b1122]/75 hover:border-[#e6c88a]/60 text-xs tracking-[0.12em] uppercase text-[#f6efe2] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#e6c88a]" />
                  <span>Replay Letter</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="min-h-[42px] px-5 rounded-full text-xs tracking-[0.12em] uppercase text-[#c9bfb0] hover:text-[#f6efe2] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Fold Envelope
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
