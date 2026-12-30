
"use strict";

/*
  SARA AI - script.js
  GitHub Pages frontend + FastAPI backend
*/

// अपना FastAPI HTTPS URL यहाँ डालें।
const BACKEND_URL = "";

const micButton =
  document.getElementById("micButton") ||
  document.getElementById("startBtn") ||
  document.getElementById("mic");

const statusElement =
  document.getElementById("status") ||
  document.getElementById("statusText");

const responseElement =
  document.getElementById("response") ||
  document.getElementById("chatResponse") ||
  document.getElementById("answer");

const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

let recognition = null;
let listening = false;
let speaking = false;
let conversationHistory = [];

function showStatus(message) {
  if (statusElement) statusElement.textContent = message;
  console.log("Sara:", message);
}

function showResponse(message) {
  if (responseElement) responseElement.textContent = message;
  console.log("Sara:", message);
}

function speak(text) {
  if (!("speechSynthesis" in window)) {
    showResponse(text);
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "hi-IN";
  utterance.rate = 0.95;
  utterance.pitch = 1.08;

  const voices = window.speechSynthesis.getVoices();
  const hindiVoice = voices.find(
    voice => voice.lang.toLowerCase().startsWith("hi")
  );

  if (hindiVoice) utterance.voice = hindiVoice;

  utterance.onstart = () => {
    speaking = true;
    showStatus("Sara बोल रही है...");
  };

  utterance.onend = () => {
    speaking = false;
    if (listening) showStatus("Sara सुन रही है...");
    else showStatus("बातचीत बंद है");
  };

  utterance.onerror = () => {
    speaking = false;
    showStatus("आवाज़ चलाने में समस्या हुई");
  };

  window.speechSynthesis.speak(utterance);
}

function createRecognition() {
  if (!SpeechRecognition) {
    showStatus("इस Chrome में Voice Recognition उपलब्ध नहीं है।");
    return false;
  }

  recognition = new SpeechRecognition();
  recognition.lang = "hi-IN";
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    listening = true;
    showStatus("🎤 Sara सुन रही है...");
    if (micButton) micButton.textContent = "बातचीत बंद करें";
  };

  recognition.onresult = async event => {
    const text = event.results[0][0].transcript.trim();

    showStatus("आपने कहा: " + text);
    showResponse("आपने कहा: " + text);

    await handleUserMessage(text);
  };

  recognition.onerror = event => {
    console.error("Microphone error:", event.error);

    if (event.error === "not-allowed") {
      showStatus("Microphone permission Allow करें।");
    } else if (event.error === "no-speech") {
      showStatus("आवाज़ सुनाई नहीं दी। दोबारा बोलें।");
    } else {
      showStatus("Mic समस्या: " + event.error);
    }

    listening = false;
    if (micButton) micButton.textContent = "🎤 Sara से बात करें";
  };

  recognition.onend = () => {
    listening = false;
    if (micButton) micButton.textContent = "🎤 Sara से बात करें";

    if (!speaking) showStatus("बातचीत बंद है");
  };

  return true;
}

async function askBackend(message) {
  if (!BACKEND_URL) {
    return "जी, मैंने आपकी बात सुन ली। AI जवाब चालू करने के लिए Backend URL सेट करना बाकी है।";
  }

  const response = await fetch(
    BACKEND_URL.replace(/\/$/, "") + "/chat",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: message,
        history: conversationHistory
      })
    }
  );

  if (!response.ok) {
    throw new Error("Backend error: " + response.status);
  }

  const data = await response.json();

  return data.reply || data.response || "मुझे जवाब नहीं मिला।";
}

async function handleUserMessage(message) {
  if (!message) return;

  const normalized = message.toLowerCase();

  if (
    normalized === "बंद करो" ||
    normalized === "रुको" ||
    normalized === "stop" ||
    normalized === "bye"
  ) {
    stopListening();
    speak("जी, ठीक है। फिर बात करेंगे।");
    return;
  }

  showStatus("Sara सोच रही है...");

  try {
    const reply = await askBackend(message);

    conversationHistory.push({
      role: "user",
      content: message
    });

    conversationHistory.push({
      role: "assistant",
      content: reply
    });

    // बातचीत को सीमित रखें।
    if (conversationHistory.length > 30) {
      conversationHistory =
        conversationHistory.slice(-30);
    }

    showResponse(reply);
    speak(reply);

  } catch (error) {
    console.error(error);
    const reply =
      "माफ़ कीजिए, अभी सर्वर से कनेक्शन नहीं हो पा रहा है।";
    showResponse(reply);
    speak(reply);
  }
}

function startListening() {
  if (!recognition && !createRecognition()) return;

  if (listening) return;

  try {
    window.speechSynthesis.cancel();
    recognition.start();
  } catch (error) {
    console.error(error);
    showStatus("Mic शुरू नहीं हुआ। दोबारा कोशिश करें।");
  }
}

function stopListening() {
  listening = false;

  if (recognition) {
    try {
      recognition.stop();
    } catch (error) {
      console.log(error);
    }
  }

  if (micButton) micButton.textContent = "🎤 Sara से बात करें";
  showStatus("बातचीत बंद है");
}

if (micButton) {
  micButton.addEventListener("click", () => {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  });
} else {
  console.error(
    "Mic button नहीं मिला। index.html में micButton ID जाँचें।"
  );
}

window.addEventListener("load", () => {
  showStatus("Sara तैयार है। Mic दबाकर बात करें।");
});


/*
  SARA AI - script.js
  GitHub Pages frontend + FastAPI backend
*/

// अपना FastAPI HTTPS URL यहाँ डालें।
const BACKEND_URL = "";

const micButton =
  document.getElementById("micButton") ||
  document.getElementById("startBtn") ||
  document.getElementById("mic");

const statusElement =
  document.getElementById("status") ||
  document.getElementById("statusText");

const responseElement =
  document.getElementById("response") ||
  document.getElementById("chatResponse") ||
  document.getElementById("answer");

const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

let recognition = null;
let listening = false;
let speaking = false;
let conversationHistory = [];

function showStatus(message) {
  if (statusElement) statusElement.textContent = message;
  console.log("Sara:", message);
}

function showResponse(message) {
  if (responseElement) responseElement.textContent = message;
  console.log("Sara:", message);
}

function speak(text) {
  if (!("speechSynthesis" in window)) {
    showResponse(text);
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "hi-IN";
  utterance.rate = 0.95;
  utterance.pitch = 1.08;

  const voices = window.speechSynthesis.getVoices();
  const hindiVoice = voices.find(
    voice => voice.lang.toLowerCase().startsWith("hi")
  );

  if (hindiVoice) utterance.voice = hindiVoice;

  utterance.onstart = () => {
    speaking = true;
    showStatus("Sara बोल रही है...");
  };

  utterance.onend = () => {
    speaking = false;
    if (listening) showStatus("Sara सुन रही है...");
    else showStatus("बातचीत बंद है");
  };

  utterance.onerror = () => {
    speaking = false;
    showStatus("आवाज़ चलाने में समस्या हुई");
  };

  window.speechSynthesis.speak(utterance);
}

function createRecognition() {
  if (!SpeechRecognition) {
    showStatus("इस Chrome में Voice Recognition उपलब्ध नहीं है।");
    return false;
  }

  recognition = new SpeechRecognition();
  recognition.lang = "hi-IN";
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    listening = true;
    showStatus("🎤 Sara सुन रही है...");
    if (micButton) micButton.textContent = "बातचीत बंद करें";
  };

  recognition.onresult = async event => {
    const text = event.results[0][0].transcript.trim();

    showStatus("आपने कहा: " + text);
    showResponse("आपने कहा: " + text);

    await handleUserMessage(text);
  };

  recognition.onerror = event => {
    console.error("Microphone error:", event.error);

    if (event.error === "not-allowed") {
      showStatus("Microphone permission Allow करें।");
    } else if (event.error === "no-speech") {
      showStatus("आवाज़ सुनाई नहीं दी। दोबारा बोलें।");
    } else {
      showStatus("Mic समस्या: " + event.error);
    }

    listening = false;
    if (micButton) micButton.textContent = "🎤 Sara से बात करें";
  };

  recognition.onend = () => {
    listening = false;
    if (micButton) micButton.textContent = "🎤 Sara से बात करें";

    if (!speaking) showStatus("बातचीत बंद है");
  };

  return true;
}

async function askBackend(message) {
  if (!BACKEND_URL) {
    return "जी, मैंने आपकी बात सुन ली। AI जवाब चालू करने के लिए Backend URL सेट करना बाकी है।";
  }

  const response = await fetch(
    BACKEND_URL.replace(/\/$/, "") + "/chat",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: message,
        history: conversationHistory
      })
    }
  );

  if (!response.ok) {
    throw new Error("Backend error: " + response.status);
  }

  const data = await response.json();

  return data.reply || data.response || "मुझे जवाब नहीं मिला।";
}

async function handleUserMessage(message) {
  if (!message) return;

  const normalized = message.toLowerCase();

  if (
    normalized === "बंद करो" ||
    normalized === "रुको" ||
    normalized === "stop" ||
    normalized === "bye"
  ) {
    stopListening();
    speak("जी, ठीक है। फिर बात करेंगे।");
    return;
  }

  showStatus("Sara सोच रही है...");

  try {
    const reply = await askBackend(message);

    conversationHistory.push({
      role: "user",
      content: message
    });

    conversationHistory.push({
      role: "assistant",
      content: reply
    });

    // बातचीत को सीमित रखें।
    if (conversationHistory.length > 30) {
      conversationHistory =
        conversationHistory.slice(-30);
    }

    showResponse(reply);
    speak(reply);

  } catch (error) {
    console.error(error);
    const reply =
      "माफ़ कीजिए, अभी सर्वर से कनेक्शन नहीं हो पा रहा है।";
    showResponse(reply);
    speak(reply);
  }
}

function startListening() {
  if (!recognition && !createRecognition()) return;

  if (listening) return;

  try {
    window.speechSynthesis.cancel();
    recognition.start();
  } catch (error) {
    console.error(error);
    showStatus("Mic शुरू नहीं हुआ। दोबारा कोशिश करें।");
  }
}

function stopListening() {
  listening = false;

  if (recognition) {
    try {
      recognition.stop();
    } catch (error) {
      console.log(error);
    }
  }

  if (micButton) micButton.textContent = "🎤 Sara से बात करें";
  showStatus("बातचीत बंद है");
}

if (micButton) {
  micButton.addEventListener("click", () => {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  });
} else {
  console.error(
    "Mic button नहीं मिला। index.html में micButton ID जाँचें।"
  );
}

window.addEventListener("load", () => {
  showStatus("Sara तैयार है। Mic दबाकर बात करें।");
});

