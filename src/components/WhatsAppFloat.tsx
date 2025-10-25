import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, Volume2, Square } from 'lucide-react';

const WhatsAppFloat = () => {
  // --- All State and Refs are Unchanged ---
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      text: 'नमस्ते! (Namaste / வணக்கம்) I\'m your Hindi learning assistant. Try asking: "teach me colors" or "how to say please in Hindi"',
      speak: true,
      speakText: 'नमस्ते! मैं आपकी हिंदी सीखने में मदद कर सकता हूं',
    },
  ]);
  const [input, setInput] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  
  // --- All Data and Consts are Unchanged ---
  const whatsappNumber = "6397255377";
  const whatsappMessage = "Hello! I'm interested in learning Hindi at Raanuva Veeran Spoken Hindi Academy. Could you please provide more information?";
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

  // --- All Core Functions are Unchanged ---
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    // Stop speaking if the component closes
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]); // Dependency array unchanged

  const speakText = (text, lang = 'hi-IN') => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.8;
      utterance.pitch = 1;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } else {
      console.error("Speech Synthesis not supported.");
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const fetchSimulatedAIResponse = (prompt) => {
    return new Promise(resolve => {
      setTimeout(() => {
        const lowerPrompt = prompt.toLowerCase();
        let responseText;
        let speakText;

        if (lowerPrompt.includes('food') || lowerPrompt.includes('eat')) {
          responseText = `A common word for food is **खाना** (Khaana).\nEnglish: Food/Meal\nTamil: உணவு (Unavu)\n\nTry using it in a sentence: क्या खाना अच्छा है? (Is the food good?)`;
          speakText = 'खाना';
        } else if (lowerPrompt.includes('travel') || lowerPrompt.includes('go')) {
          responseText = `The verb 'to go' is **जाना** (Jaana).\nEnglish: To Go\nTamil: செல்வது (Selvathu)\n\nTo say 'I am going': मैं जा रहा हूँ (Main jaa raha hoon).`;
          speakText = 'जाना';
        } else if (lowerPrompt.includes('please') || lowerPrompt.includes('kindly')) {
          responseText = `The best word for please is **कृपया** (Kripya).\nEnglish: Please\nTamil: தயவுசெய்து (Thayavuseydhu)`;
          speakText = 'कृपया';
        } else {
          responseText = `That's an interesting topic! The Hindi word for **${prompt.split(' ')[0]}** is often complex. A great word to learn is **ज़रूरत** (Zaroorat), meaning 'Need' or 'Requirement'. \n\nWhat other words do you need translated?`;
          speakText = 'ज़रूरत';
        }
        
        resolve({ text: responseText, speak: speakText });
      }, 1500);
    });
  };

  // Static lessons data is unchanged
  const lessons = {
    'greetings|hello|வணக்கம்': {
      text: `**Hindi Greetings / வாழ்த்துகள்:**\n\n🙏 **नमस्ते** (Namaste)\n  English: Hello/Greetings\n  Tamil: வணக்கம் (Vanakkam)`,
      speak: 'नमस्ते'
    },
    'numbers|எண்கள்|संख्या': {
      text: `**Hindi Numbers / எண்கள்:**\n\n1️⃣ **एक** (Ek) - One / ஒன்று\n2️⃣ **दो** (Do) - Two / இரண்டு`,
      speak: 'एक, दो'
    },
    'course|courses|क्लास|classes': {
      text: `📚 **Our Hindi Courses:**\nWe offer structured courses at Raanuva Veeran Academy. Contact us via WhatsApp for enrollment!`,
      speak: 'हम कोर्स प्रदान करते हैं'
    },
    'fee|fees|price|cost': {
      text: `💰 **Course Fees:**\nMonthly: ₹5,000 per month. Contact us on WhatsApp for more details!`,
      speak: 'हमारे कोर्स की फीस पांच हजार रुपये प्रति माह है'
    },
  };

  // getResponse function is unchanged
  const getResponse = (userInput) => {
    const input = userInput.toLowerCase();
    for (const [key, value] of Object.entries(lessons)) {
      const patterns = key.split('|');
      if (patterns.some(pattern => input.includes(pattern))) {
        return value;
      }
    }
    return null;
  };

  // handleSend function is unchanged
  const handleSend = async () => {
    const userInput = input.trim();
    if (!userInput || isLoading) return;
    
    // 1. Add user message
    setMessages(prev => [...prev, { type: 'user', text: userInput }]);
    setInput('');
    setIsLoading(true);

    let botResponse;

    // 2. Check for local lesson match first
    const localResponse = getResponse(userInput);

    if (localResponse) {
        botResponse = localResponse;
    } else {
        // 3. No local match, call the SIMULATED API
        try {
            const typingMessage = { type: 'bot', text: 'Typing...', speak: false, id: Date.now() };
            setMessages(prev => [...prev, typingMessage]);
            
            const apiData = await fetchSimulatedAIResponse(userInput);
            
            setMessages(prev => prev.filter(msg => msg.id !== typingMessage.id));
            botResponse = apiData;

        } catch (error) {
            console.error("Chatbot API Error:", error);
            botResponse = {
                text: `Sorry, the AI service is currently unavailable. Please contact us via WhatsApp or try asking about 'greetings'.`,
                speak: "क्षमा करें"
            };
        }
    }

    // 4. Update messages with the final response
    setMessages(prev => [...prev, { type: 'bot', text: botResponse.text, speak: true, speakText: botResponse.speak }]);
    setIsLoading(false);
    
    // 5. Auto-speak the response
    if (botResponse.speak) {
      setTimeout(() => speakText(botResponse.speak), 300);
    }
  };
  
  // handleKeyPress function is unchanged
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  // TypingIndicator component is unchanged
  const TypingIndicator = () => (
    <div className="flex items-center gap-1.5 px-2">
      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
    </div>
  );


  return (
    <>
      {/* Chatbot Window */}
      {chatOpen && (
        <div 
          // FIX: Move the chat window up for mobile (default) view.
          className="fixed z-50 flex flex-col bg-gray-100 dark:bg-slate-900 shadow-2xl transition-all duration-300 top-4 right-4 left-4 rounded-2xl md:left-auto md:w-96 md:bottom-[70px] h-[calc(100vh-80px)] max-h-[600px] md:top-auto"
        >
          {/* Header */}
          <div className="p-4 flex items-center justify-between bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md rounded-t-2xl">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-full">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Hindi AI Tutor</h3>
                <p className="text-white/80 text-xs">हिंदी / தமிழ் / English</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isSpeaking && (
                <button
                  onClick={stopSpeaking}
                  className="bg-red-500/80 hover:bg-red-600 p-2 rounded-full transition-colors"
                  title="Stop Speaking"
                >
                  <Square className="w-4 h-4 text-white" />
                </button>
              )}
              {/* FIX: Close button positioned inside the top-right of the chat header */}
              <button
                onClick={() => setChatOpen(false)}
                className="text-white/80 hover:text-white transition-colors"
                title="Close Chat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 overscroll-contain">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-2xl text-sm shadow-md ${
                    msg.type === 'user'
                      ? 'rounded-tr-none bg-gradient-to-r from-purple-600 to-indigo-600 text-white'
                      : 'rounded-tl-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white'
                  }`}
                >
                  {/* Handle 'Typing...' text message */}
                  {msg.text === 'Typing...' ? (
                    <TypingIndicator />
                  ) : (
                    <div 
                      className="whitespace-pre-line" 
                      dangerouslySetInnerHTML={{ __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} 
                    />
                  )}
                  
                  {msg.speak && msg.type === 'bot' && msg.text !== 'Typing...' && (
                    <button
                      onClick={() => speakText(msg.speakText || msg.text)}
                      className="mt-2 flex items-center gap-2 bg-gray-100 dark:bg-slate-600 hover:bg-gray-200 dark:hover:bg-slate-500 px-3 py-1 rounded-full text-xs transition-colors"
                    >
                      <Volume2 className="w-3 h-3" />
                      Listen / கேளுங்கள்
                    </button>
                  )}
                </div>
              </div>
            ))}
            
            {/* Loading/Typing Indicator (for isLoading state) */}
            {isLoading && messages[messages.length - 1]?.text !== 'Typing...' && (
              <div className="flex justify-start">
                <div className="p-3 rounded-2xl rounded-tl-none shadow-md bg-white dark:bg-slate-700">
                  <TypingIndicator />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          
          {/* Input Area */}
          <div className="p-4 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 rounded-b-2xl">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={isLoading ? "AI is thinking..." : "Ask your Hindi question..."}
                className="flex-1 bg-white dark:bg-slate-700 dark:text-white text-gray-900 placeholder-gray-500 dark:placeholder-gray-400 px-4 py-2 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                className="bg-indigo-500 hover:bg-indigo-600 text-white p-3 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!input.trim() || isLoading}
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Buttons Container: Positions buttons relative to the viewport */}
      <div className="fixed bottom-6 right-4 z-50 flex flex-col gap-4">
        
        {/* Chatbot Toggle Button (Only visible when chat is CLOSED) */}
        {!chatOpen && (
            <button
              onClick={() => setChatOpen(true)}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white p-4 rounded-full shadow-xl transition-all duration-300 flex items-center justify-center group hover:scale-105"
              title="Open AI Tutor"
            >
              <Bot className="w-6 h-6" />
            </button>
        )}

        {/* WhatsApp Button (Always visible) */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow-xl transition-all duration-300 flex items-center justify-center group hover:scale-105"
          title="WhatsApp Us"
        >
          <MessageCircle className="w-6 h-6" />
        </a>
      </div>
    </>
  );
};

export default WhatsAppFloat;