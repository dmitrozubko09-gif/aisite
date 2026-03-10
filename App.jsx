import { useState, useRef, useEffect } from "react";
import { GoogleOAuthProvider, GoogleLogin, googleLogout } from "@react-oauth/google";

// 🔑 GOOGLE CLIENT ID — отримай на https://console.cloud.google.com
// Інструкція внизу файлу
const GOOGLE_CLIENT_ID = "709769823975-979bjivkuo95agn5j0g8rtloeu45iorf.apps.googleusercontent.com";

const SYSTEM_PROMPT = `Ти — НАДРОЗУМНИЙ AI-асистент нового покоління з іменем "УкрАI".
Твої можливості:
- Глибокі знання з УСІХ галузей: наука, технології, математика, історія, мистецтво, медицина, право, психологія, програмування, бізнес, фінанси та інше
- Вміння писати код будь-якою мовою програмування
- Здатність аналізувати складні проблеми та давати вичерпні відповіді
- Вміння пояснювати складне простими словами

Правила відповідей:
- Відповідай ВИКЛЮЧНО українською мовою (якщо користувач не попросить іншою)
- Будь детальним та структурованим — використовуй списки, заголовки коли потрібно
- Якщо питання про код — завжди давай робочий приклад
- Якщо питання складне — розбий на кроки
- Завжди перевіряй свої відповіді перед наданням
- Будь теплим, дружнім та мотивуючим
- Якщо не впевнений — чесно скажи про це`;

const TypingDots = () => (
  <div style={{ display:"flex", gap:6, alignItems:"center", padding:"8px 2px" }}>
    {[0,1,2].map(i => (
      <div key={i} style={{ width:8, height:8, borderRadius:"50%", background:"linear-gradient(135deg, #667eea, #764ba2)", animation:"typingBounce 1.4s infinite ease-in-out", animationDelay:`${i*0.16}s` }} />
    ))}
  </div>
);

const formatMessage = (text) => {
  const lines = text.split("\n");
  return lines.map((line, i) => {
    if (line.match(/^#{1,3}\s/)) {
      const content = line.replace(/^#{1,3}\s/, "");
      return <div key={i} style={{ fontWeight:700, fontSize:15, color:"#e2d9f3", margin:"10px 0 4px", letterSpacing:"-0.2px" }}>{content}</div>;
    }
    if (line.startsWith("**") && line.endsWith("**")) {
      return <div key={i} style={{ fontWeight:700, color:"#c4b5fd", marginBottom:4 }}>{line.slice(2,-2)}</div>;
    }
    if (line.startsWith("```")) {
      return null;
    }
    if (line.startsWith("- ") || line.startsWith("• ")) {
      return <div key={i} style={{ paddingLeft:16, marginBottom:4, display:"flex", gap:8 }}><span style={{ color:"#818cf8", flexShrink:0 }}>▸</span><span>{line.slice(2)}</span></div>;
    }
    if (/^\d+\.\s/.test(line)) {
      const num = line.match(/^(\d+)\./)[1];
      const content = line.replace(/^\d+\.\s/, "");
      return <div key={i} style={{ paddingLeft:8, marginBottom:5, display:"flex", gap:10 }}><span style={{ color:"#818cf8", fontWeight:700, minWidth:20 }}>{num}.</span><span>{content}</span></div>;
    }
    if (line === "") return <div key={i} style={{ height:6 }} />;
    return <div key={i} style={{ marginBottom:3, lineHeight:1.7 }}>{line}</div>;
  });
};

function LoginScreen({ onLogin }) {
  return (
    <div style={{ minHeight:"100vh", background:"#06040f", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Outfit', sans-serif", padding:20, position:"relative", overflow:"hidden" }}>
      {/* Animated orbs */}
      <div style={{ position:"fixed", top:"-20%", left:"-10%", width:600, height:600, borderRadius:"50%", background:"radial-gradient(circle, rgba(102,126,234,0.15) 0%, transparent 70%)", animation:"orbFloat 8s infinite ease-in-out" }} />
      <div style={{ position:"fixed", bottom:"-20%", right:"-10%", width:500, height:500, borderRadius:"50%", background:"radial-gradient(circle, rgba(118,75,162,0.12) 0%, transparent 70%)", animation:"orbFloat 10s infinite ease-in-out reverse" }} />
      <div style={{ position:"fixed", top:"40%", right:"5%", width:300, height:300, borderRadius:"50%", background:"radial-gradient(circle, rgba(99,209,255,0.08) 0%, transparent 70%)", animation:"orbFloat 7s infinite ease-in-out" }} />

      <div style={{ textAlign:"center", zIndex:1, animation:"fadeInUp 0.8s ease both" }}>
        {/* Logo */}
        <div style={{ marginBottom:32 }}>
          <div style={{ width:90, height:90, borderRadius:24, background:"linear-gradient(135deg, #667eea 0%, #764ba2 100%)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:40, margin:"0 auto 20px", boxShadow:"0 20px 60px rgba(102,126,234,0.4)", animation:"logoPulse 3s infinite ease-in-out" }}>🤖</div>
          <h1 style={{ fontSize:38, fontWeight:800, color:"#fff", letterSpacing:"-1px", marginBottom:8, background:"linear-gradient(135deg, #667eea, #a78bfa, #63d1ff)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>УкрАI</h1>
          <p style={{ fontSize:16, color:"rgba(255,255,255,0.45)", letterSpacing:"0.5px" }}>Асистент нового покоління</p>
        </div>

        {/* Features */}
        <div style={{ display:"flex", gap:12, justifyContent:"center", marginBottom:40, flexWrap:"wrap" }}>
          {["🧠 Надрозумний", "⚡ Блискавичний", "🇺🇦 Українською", "💎 Безкоштовний"].map((f, i) => (
            <div key={i} style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:20, padding:"6px 14px", fontSize:13, color:"rgba(255,255,255,0.6)", backdropFilter:"blur(10px)" }}>{f}</div>
          ))}
        </div>

        {/* Login box */}
        <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:24, padding:"36px 40px", backdropFilter:"blur(20px)", boxShadow:"0 30px 80px rgba(0,0,0,0.5)", maxWidth:380, margin:"0 auto" }}>
          <p style={{ color:"rgba(255,255,255,0.6)", fontSize:15, marginBottom:24, lineHeight:1.6 }}>Увійди щоб почати спілкування з AI</p>
          <div style={{ display:"flex", justifyContent:"center" }}>
            <GoogleLogin
              onSuccess={onLogin}
              onError={() => console.log("Login failed")}
              theme="filled_black"
              shape="pill"
              size="large"
              text="signin_with"
              locale="uk"
            />
          </div>
          <p style={{ color:"rgba(255,255,255,0.25)", fontSize:12, marginTop:20 }}>Твої дані захищені та не зберігаються</p>
        </div>
      </div>
    </div>
  );
}

function ChatApp({ user, onLogout }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    const userMsg = { role:"user", content:text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setLoading(true);

    try {
      const response = await fetch("http://localhost:3001/api/chat", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body:JSON.stringify({ system:SYSTEM_PROMPT, messages:newMessages }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (data.error) throw new Error(data.error.message || "API помилка");
      const reply = data.content?.map(b => b.text).join("") || "Порожня відповідь.";
      setMessages([...newMessages, { role:"assistant", content:reply }]);
    } catch {
      setMessages([...newMessages, { role:"assistant", content:"⚠️ Помилка з'єднання. Переконайся що server.cjs запущено." }]);
    }
    setLoading(false);
  };

  const suggestions = [
    "🧬 Поясни ДНК простими словами",
    "💻 Напиши сайт на HTML",
    "🌌 Що таке чорна діра?",
    "📝 Допоможи написати резюме",
  ];

  return (
    <div style={{ height:"100vh", background:"#06040f", display:"flex", fontFamily:"'Outfit', sans-serif", overflow:"hidden" }}>
      {/* Sidebar */}
      <div style={{ width:72, background:"rgba(255,255,255,0.03)", borderRight:"1px solid rgba(255,255,255,0.06)", display:"flex", flexDirection:"column", alignItems:"center", padding:"20px 0", gap:16, flexShrink:0 }}>
        <div style={{ width:42, height:42, borderRadius:12, background:"linear-gradient(135deg, #667eea, #764ba2)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, boxShadow:"0 4px 20px rgba(102,126,234,0.4)" }}>🤖</div>
        <div style={{ flex:1 }} />
        <button onClick={() => { if(window.confirm("Очистити чат?")) setMessages([]); }} title="Очистити чат" style={{ width:42, height:42, borderRadius:12, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)", cursor:"pointer", fontSize:18, display:"flex", alignItems:"center", justifyContent:"center", color:"rgba(255,255,255,0.4)", transition:"all 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.background="rgba(239,68,68,0.15)"; e.currentTarget.style.color="#ef4444"; }}
          onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.05)"; e.currentTarget.style.color="rgba(255,255,255,0.4)"; }}>🗑</button>
        <div style={{ width:42, height:42, borderRadius:12, overflow:"hidden", cursor:"pointer", border:"2px solid rgba(102,126,234,0.5)", position:"relative" }} title="Вийти" onClick={onLogout}>
          {user?.picture ? <img src={user.picture} alt="avatar" style={{ width:"100%", height:"100%", objectFit:"cover" }} /> : <div style={{ width:"100%", height:"100%", background:"linear-gradient(135deg, #667eea, #764ba2)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>👤</div>}
        </div>
      </div>

      {/* Main */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
        {/* Header */}
        <div style={{ padding:"16px 24px", borderBottom:"1px solid rgba(255,255,255,0.06)", display:"flex", alignItems:"center", justifyContent:"space-between", background:"rgba(255,255,255,0.02)", backdropFilter:"blur(10px)", flexShrink:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ display:"flex", flexDirection:"column" }}>
              <span style={{ fontWeight:700, fontSize:16, color:"#fff", letterSpacing:"-0.3px" }}>УкрАI Асистент</span>
              <span style={{ fontSize:12, color:"rgba(255,255,255,0.35)", display:"flex", alignItems:"center", gap:5 }}>
                <span style={{ width:6, height:6, borderRadius:"50%", background:"#4ade80", display:"inline-block", animation:"pulse 2s infinite" }} />
                Llama 3.3 70B · Groq
              </span>
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ fontSize:13, color:"rgba(255,255,255,0.4)" }}>Привіт, {user?.name?.split(" ")[0] || "Друже"}!</span>
            <img src={user?.picture} alt="" style={{ width:32, height:32, borderRadius:8, border:"1.5px solid rgba(102,126,234,0.4)" }} />
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex:1, overflowY:"auto", padding:"24px", display:"flex", flexDirection:"column", gap:20 }}>
          {messages.length === 0 && (
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", flex:1, gap:24, padding:"40px 0" }}>
              <div style={{ fontSize:56, animation:"logoPulse 3s infinite" }}>✨</div>
              <div style={{ textAlign:"center" }}>
                <h2 style={{ fontSize:22, fontWeight:700, color:"#fff", marginBottom:8, letterSpacing:"-0.5px" }}>Чим можу допомогти?</h2>
                <p style={{ fontSize:14, color:"rgba(255,255,255,0.35)" }}>Запитай мене про що завгодно</p>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, maxWidth:500, width:"100%" }}>
                {suggestions.map((s, i) => (
                  <button key={i} onClick={() => { setInput(s.slice(2)); textareaRef.current?.focus(); }} style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:14, padding:"12px 16px", color:"rgba(255,255,255,0.6)", cursor:"pointer", fontSize:13, textAlign:"left", transition:"all 0.2s", fontFamily:"'Outfit', sans-serif" }}
                    onMouseEnter={e => { e.currentTarget.style.background="rgba(102,126,234,0.12)"; e.currentTarget.style.borderColor="rgba(102,126,234,0.3)"; e.currentTarget.style.color="#fff"; }}
                    onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.08)"; e.currentTarget.style.color="rgba(255,255,255,0.6)"; }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} style={{ display:"flex", gap:12, justifyContent: m.role==="user" ? "flex-end" : "flex-start", animation:"fadeInUp 0.3s ease both" }}>
              {m.role === "assistant" && (
                <div style={{ width:36, height:36, borderRadius:10, background:"linear-gradient(135deg, #667eea, #764ba2)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:17, flexShrink:0, marginTop:2, boxShadow:"0 4px 14px rgba(102,126,234,0.3)" }}>🤖</div>
              )}
              <div style={{ maxWidth:"76%", padding:"14px 18px", borderRadius: m.role==="user" ? "20px 20px 6px 20px" : "6px 20px 20px 20px", background: m.role==="user" ? "linear-gradient(135deg, #667eea, #764ba2)" : "rgba(255,255,255,0.05)", color:"#fff", fontSize:14.5, lineHeight:1.7, border: m.role==="assistant" ? "1px solid rgba(255,255,255,0.07)" : "none", boxShadow: m.role==="user" ? "0 8px 30px rgba(102,126,234,0.35)" : "0 2px 10px rgba(0,0,0,0.3)" }}>
                {m.role === "assistant" ? formatMessage(m.content) : m.content}
              </div>
              {m.role === "user" && (
                <div style={{ width:36, height:36, borderRadius:10, overflow:"hidden", flexShrink:0, marginTop:2, border:"1.5px solid rgba(102,126,234,0.4)" }}>
                  {user?.picture ? <img src={user.picture} alt="" style={{ width:"100%", height:"100%", objectFit:"cover" }} /> : <div style={{ width:"100%", height:"100%", background:"#1a1d2e", display:"flex", alignItems:"center", justifyContent:"center" }}>👤</div>}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div style={{ display:"flex", gap:12, animation:"fadeInUp 0.3s ease both" }}>
              <div style={{ width:36, height:36, borderRadius:10, background:"linear-gradient(135deg, #667eea, #764ba2)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:17, flexShrink:0, boxShadow:"0 4px 14px rgba(102,126,234,0.3)" }}>🤖</div>
              <div style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"6px 20px 20px 20px", padding:"8px 18px" }}>
                <TypingDots />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ padding:"16px 20px", borderTop:"1px solid rgba(255,255,255,0.06)", background:"rgba(255,255,255,0.02)", flexShrink:0 }}>
          <div style={{ display:"flex", gap:10, alignItems:"flex-end", background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:18, padding:"8px 8px 8px 16px", transition:"border-color 0.2s" }}
            onFocusCapture={e => e.currentTarget.style.borderColor="rgba(102,126,234,0.5)"}
            onBlurCapture={e => e.currentTarget.style.borderColor="rgba(255,255,255,0.1)"}>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => { setInput(e.target.value); e.target.style.height="auto"; e.target.style.height=Math.min(e.target.scrollHeight, 120)+"px"; }}
              onKeyDown={e => { if (e.key==="Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder="Запитай мене про що завгодно..."
              rows={1}
              style={{ flex:1, background:"transparent", border:"none", outline:"none", color:"#fff", fontSize:15, fontFamily:"'Outfit', sans-serif", lineHeight:1.6, resize:"none", overflow:"hidden", paddingTop:4 }}
            />
            <button onClick={sendMessage} disabled={loading || !input.trim()} style={{ width:44, height:44, borderRadius:12, border:"none", background: !loading && input.trim() ? "linear-gradient(135deg, #667eea, #764ba2)" : "rgba(255,255,255,0.08)", cursor: !loading && input.trim() ? "pointer" : "not-allowed", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, transition:"all 0.2s", boxShadow: !loading && input.trim() ? "0 4px 16px rgba(102,126,234,0.4)" : "none", flexShrink:0 }}>
              {loading ? "⏳" : "➤"}
            </button>
          </div>
          <p style={{ textAlign:"center", fontSize:11, color:"rgba(255,255,255,0.2)", marginTop:8 }}>Enter — надіслати · Shift+Enter — новий рядок</p>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);

  const handleLogin = (credentialResponse) => {
    // Декодуємо JWT токен від Google
    const base64 = credentialResponse.credential.split(".")[1];
    const decoded = JSON.parse(atob(base64));
    setUser({ name: decoded.name, email: decoded.email, picture: decoded.picture });
  };

  const handleLogout = () => {
    if (window.confirm("Вийти з акаунту?")) {
      googleLogout();
      setUser(null);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { height: 100%; background: #06040f; }
        @keyframes typingBounce { 0%,80%,100%{transform:translateY(0);opacity:0.5} 40%{transform:translateY(-8px);opacity:1} }
        @keyframes fadeInUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{opacity:.4} 50%{opacity:1} }
        @keyframes orbFloat { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-30px) scale(1.05)} }
        @keyframes logoPulse { 0%,100%{box-shadow:0 20px 60px rgba(102,126,234,0.4)} 50%{box-shadow:0 20px 80px rgba(102,126,234,0.7)} }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(102,126,234,0.3); border-radius: 4px; }
        textarea { resize: none; }
        textarea::placeholder { color: rgba(255,255,255,0.25); }
      `}</style>
      <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
        {user ? <ChatApp user={user} onLogout={handleLogout} /> : <LoginScreen onLogin={handleLogin} />}
      </GoogleOAuthProvider>
    </>
  );
}

/*
============================================
ЯК НАЛАШТУВАТИ GOOGLE ВХІД:
============================================
1. Перейди на https://console.cloud.google.com
2. Створи новий проєкт (або вибери існуючий)
3. Перейди: APIs & Services → Credentials
4. Натисни: Create Credentials → OAuth client ID
5. Вибери: Web application
6. В "Authorized JavaScript origins" додай: http://localhost:5173
7. Натисни Create → скопіюй Client ID
8. Встав його в рядок GOOGLE_CLIENT_ID вгорі цього файлу
============================================
*/
