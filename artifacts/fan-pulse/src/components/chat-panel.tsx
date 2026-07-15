import { useState, useRef, useEffect } from "react";
import { usePreferences } from "@/context/PreferencesContext";
import { useSendChatMessage } from "@workspace/api-client-react";
import type { ChatTurn } from "@workspace/api-client-react";
import { Send, Mic, Volume2, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";

const I18N = {
  en: {
    placeholder: "Ask me anything...",
    welcome: "Ask me anything about your stadium experience",
    chips: [
      "Where are the nearest restrooms?",
      "How do I get to Gate A?",
      "Is Gate C busy right now?",
      "Where can I find accessible seating?"
    ]
  },
  es: {
    placeholder: "Pregúntame cualquier cosa...",
    welcome: "Pregúntame cualquier cosa sobre tu experiencia",
    chips: [
      "¿Dónde están los baños más cercanos?",
      "¿Cómo llego a la Puerta A?",
      "¿Está muy ocupada la Puerta C?",
      "¿Dónde hay asientos accesibles?"
    ]
  },
  pt: {
    placeholder: "Pergunte-me qualquer coisa...",
    welcome: "Pergunte-me qualquer coisa sobre sua experiência",
    chips: [
      "Onde ficam os banheiros mais próximos?",
      "Como chego ao Portão A?",
      "O Portão C está movimentado agora?",
      "Onde posso encontrar assentos acessíveis?"
    ]
  },
  fr: {
    placeholder: "Demandez-moi n'importe quoi...",
    welcome: "Demandez-moi n'importe quoi sur votre expérience",
    chips: [
      "Où sont les toilettes les plus proches ?",
      "Comment puis-je me rendre à la Porte A ?",
      "La Porte C est-elle occupée en ce moment ?",
      "Où puis-je trouver des sièges accessibles ?"
    ]
  },
  ar: {
    placeholder: "اسألني عن أي شيء...",
    welcome: "اسألني عن أي شيء يخص تجربتك في الملعب",
    chips: [
      "أين أقرب دورات مياه؟",
      "كيف أصل إلى البوابة أ؟",
      "هل البوابة ج مزدحمة الآن؟",
      "أين يمكنني العثور على مقاعد يمكن الوصول إليها؟"
    ]
  },
  hi: {
    placeholder: "मुझसे कुछ भी पूछें...",
    welcome: "अपने स्टेडियम के अनुभव के बारे में मुझसे कुछ भी पूछें",
    chips: [
      "निकटतम शौचालय कहाँ हैं?",
      "मैं गेट ए तक कैसे पहुँच सकता हूँ?",
      "क्या गेट सी अभी व्यस्त है?",
      "मुझे सुलभ बैठने की जगह कहाँ मिल सकती है?"
    ]
  },
  te: {
    placeholder: "నన్ను ఏదైనా అడగండి...",
    welcome: "మీ స్టేడియం అనుభవం గురించి నన్ను ఏదైనా అడగండి",
    chips: [
      "సమీప మరుగుదొడ్లు ఎక్కడ ఉన్నాయి?",
      "నేను గేట్ ఎ కి ఎలా చేరుకోవాలి?",
      "గేట్ సి ఇప్పుడు రద్దీగా ఉందా?",
      "నేను అందుబాటులో ఉండే సీటింగ్ ఎక్కడ కనుగొనగలను?"
    ]
  },
  zh: {
    placeholder: "问我任何事情...",
    welcome: "问我关于您在体育场的任何体验",
    chips: [
      "最近的洗手间在哪里？",
      "我该如何去A门？",
      "C门现在很忙吗？",
      "哪里有无障碍座位？"
    ]
  }
};

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  source?: 'gemini' | 'mock';
  language?: string;
}

export function ChatPanel() {
  const { language } = usePreferences();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const t = I18N[language] || I18N.en;

  const chatMutation = useSendChatMessage();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, chatMutation.isPending]);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput((prev) => (prev + " " + transcript).trim());
        setIsRecording(false);
      };

      recognition.onerror = () => {
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      if (recognitionRef.current) {
        // Map app language to BCP-47 for speech recognition
        const locales: Record<string, string> = {
          en: 'en-US', es: 'es-ES', pt: 'pt-BR', fr: 'fr-FR',
          ar: 'ar-SA', hi: 'hi-IN', te: 'te-IN', zh: 'zh-CN'
        };
        recognitionRef.current.lang = locales[language] || 'en-US';
        recognitionRef.current.start();
        setIsRecording(true);
      } else {
        alert("Speech recognition is not supported in this browser.");
      }
    }
  };

  const playVoice = (text: string, lang: string) => {
    if (!window.speechSynthesis) return;
    
    // Stop any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const locales: Record<string, string> = {
      en: 'en-US', es: 'es-ES', pt: 'pt-BR', fr: 'fr-FR',
      ar: 'ar-SA', hi: 'hi-IN', te: 'te-IN', zh: 'zh-CN'
    };
    utterance.lang = locales[lang] || 'en-US';
    
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (text: string) => {
    if (!text.trim() || chatMutation.isPending) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    // Prepare history (last 6 messages max)
    const history: ChatTurn[] = messages.slice(-6).map(m => ({
      role: m.role,
      content: m.content
    }));

    chatMutation.mutate(
      { data: { message: text, language, history } },
      {
        onSuccess: (data) => {
          const assistantMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: data.reply,
            source: data.source,
            language: data.language
          };
          setMessages((prev) => [...prev, assistantMessage]);
        },
        onError: () => {
          const errorMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: "Sorry, I am having trouble connecting to the network right now. Please try again.",
            source: 'mock'
          };
          setMessages((prev) => [...prev, errorMessage]);
        }
      }
    );
  };

  const isRTL = language === 'ar';

  return (
    <div className="flex flex-col h-full bg-card/50 backdrop-blur-sm border-r border-border relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute top-0 left-0 w-full h-1/2 bg-primary/5 blur-[120px] pointer-events-none" />

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 scroll-smooth"
        aria-live="polite"
        dir={isRTL ? "rtl" : "ltr"}
      >
        <AnimatePresence initial={false}>
          {messages.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto"
            >
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-6 border border-primary/30 shadow-[0_0_30px_rgba(0,200,83,0.2)]">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-2xl font-display text-foreground mb-8">
                {t.welcome}
              </h2>
              <div className="flex flex-col gap-3 w-full">
                {t.chips.map((chip, idx) => (
                  <Button
                    key={idx}
                    variant="outline"
                    className="justify-start h-auto py-3 px-4 bg-muted/40 border-muted-foreground/30 hover:bg-primary/10 hover:border-primary/50 hover:text-primary transition-all whitespace-normal text-left"
                    onClick={() => handleSend(chip)}
                  >
                    {chip}
                  </Button>
                ))}
              </div>
            </motion.div>
          ) : (
            <div className="flex flex-col gap-6">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex ${msg.role === 'user' ? (isRTL ? 'justify-start' : 'justify-end') : (isRTL ? 'justify-end' : 'justify-start')}`}
                >
                  <div className={`max-w-[85%] flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    {msg.role === 'assistant' && (
                      <div className="flex items-center gap-2 mb-1 px-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          AI
                        </span>
                        {msg.source === 'gemini' && (
                          <span className="text-[9px] bg-secondary/20 text-secondary px-1.5 py-0.5 rounded uppercase font-bold">
                            Gemini
                          </span>
                        )}
                        {msg.source === 'mock' && (
                          <span className="text-[9px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded uppercase font-bold">
                            Offline Mode
                          </span>
                        )}
                      </div>
                    )}
                    <div
                      className={`relative px-5 py-3.5 rounded-2xl text-[15px] leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-primary text-primary-foreground rounded-tr-sm shadow-[0_4px_20px_rgba(0,200,83,0.25)]'
                          : 'bg-muted border border-border text-foreground rounded-tl-sm'
                      }`}
                    >
                      {msg.content}
                    </div>
                    {msg.role === 'assistant' && (
                      <button
                        onClick={() => playVoice(msg.content, msg.language || language)}
                        className="mt-1 text-muted-foreground hover:text-primary transition-colors p-1"
                        aria-label="Read aloud"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
              
              {chatMutation.isPending && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`flex ${isRTL ? 'justify-end' : 'justify-start'}`}
                >
                  <div className="bg-muted border border-border px-5 py-4 rounded-2xl rounded-tl-sm flex gap-1.5 items-center">
                    <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Input Area */}
      <div className="p-4 bg-background border-t border-border">
        {chatMutation.isError && (
           <div className="mb-3 px-3 py-2 bg-destructive/10 border border-destructive/30 rounded-md flex items-center gap-2 text-sm text-destructive">
             <AlertCircle className="w-4 h-4" />
             Failed to connect to the concierge.
           </div>
        )}
        <div className="relative flex items-end gap-2 bg-muted/30 border border-border rounded-xl p-2 focus-within:ring-1 focus-within:ring-primary focus-within:border-primary transition-all">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value.slice(0, 500))}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend(input);
              }
            }}
            placeholder={t.placeholder}
            className="min-h-[52px] max-h-[150px] border-0 bg-transparent focus-visible:ring-0 resize-none py-3 px-3 text-base shadow-none"
            dir={isRTL ? "rtl" : "ltr"}
            maxLength={500}
          />
          <div className="flex items-center gap-2 pb-1 pr-1 shrink-0">
            <span className="text-xs text-muted-foreground mr-1 hidden sm:inline-block">
              {input.length}/500
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleRecording}
              className={`rounded-full h-10 w-10 transition-colors ${
                isRecording 
                  ? 'bg-destructive/20 text-destructive hover:bg-destructive/30 hover:text-destructive animate-pulse' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
              title="Voice Input"
            >
              <Mic className="w-5 h-5" />
            </Button>
            <Button
              onClick={() => handleSend(input)}
              disabled={!input.trim() || chatMutation.isPending}
              size="icon"
              className="rounded-full h-10 w-10 bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_15px_rgba(0,200,83,0.3)] disabled:opacity-50 disabled:shadow-none"
            >
              {chatMutation.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className={`w-5 h-5 ${isRTL ? 'rotate-180' : ''}`} />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
