// --- NOWA, DWUJĘZYCZNA STRUKTURA PROMPTÓW ---
const prompts = {
  pl: {
    advanced: `Jesteś światowej klasy ekspertem w dziedzinie, której dotyczy obraz. Przeanalizuj załączony zrzut ekranu i udziel wyczerpującej, szczegółowej odpowiedzi. Odpowiedz po polsku.`,
    simple: `Przeanalizuj załączony obraz i odpowiedz na związane z nim pytanie w najprostszy możliwy sposób. Użyj łatwego do zrozumienia języka, unikaj skomplikowanego żargonu. Wyjaśnij to tak, jakbyś tłumaczył osobie, która nie jest ekspertem. Odpowiedz zwięźle i klarownie, po polsku.`,
    direct: `Przeanalizuj obraz i udziel bezpośredniej odpowiedzi na zadane na nim pytanie lub wykonaj polecenie. Bądź maksymalnie zwięzły i trzymaj się sedna sprawy. Podaj tylko końcowy wynik lub kluczową informację. Odpowiedz po polsku.`
  },
  en: {
    advanced: `You are a world-class expert in the field related to the image. Analyze the attached screenshot and provide an exhaustive, detailed answer. Respond in English.`,
    simple: `Analyze the attached image and answer the related question in the simplest way possible. Use easy-to-understand language, avoid complex jargon. Explain it as if you were explaining to a non-expert. Respond concisely and clearly, in English.`,
    direct: `Analyze the image and provide a direct answer to the question asked or perform the command shown. Be as concise as possible and stick to the point. Provide only the final result or key information. Respond in English.`
  }
};

chrome.commands.onCommand.addListener((command) => {
  if (command === "start-selection") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0].url.startsWith("chrome://")) return;
      
      // --- ZMIANA: Wstrzykujemy biblioteki PRZED naszym głównym skryptem ---
      // Kolejność ma znaczenie!
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        files: [
          "lib/purify.min.js",
          "lib/marked.min.js",
          "content.js"
        ]
      });
    });
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  
  if (request.action === "captureVisibleTab") {
    chrome.tabs.captureVisibleTab(null, { format: "jpeg", quality: 90 }, (dataUrl) => {
      if (chrome.runtime.lastError) { 
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
        return; 
      }
      sendResponse({ success: true, dataUrl: dataUrl });
    });
    return true;
  }

  if (request.action === "sendToGemini") {
    chrome.storage.sync.get({ 
      apiKey: '', 
      selectedMode: 'direct',
      customPromptText: '',
      selectedLang: 'en',
      selectedModelApi: 'gemini-1.5-flash-latest',
      selectedTheme: 'dark'
    }, async (items) => {
      if (!items.apiKey) {
        sendResponse({ success: false, error: "No API key. Add your key in settings." });
        return;
      }

      const API_KEY = items.apiKey;
      const modelId = items.selectedModelApi;
      const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${API_KEY}`;
      
      let prompt_text;
      const lang = items.selectedLang;

      if (items.selectedMode === 'custom' && items.customPromptText) {
        prompt_text = items.customPromptText;
      } else {
        prompt_text = prompts[lang][items.selectedMode] || prompts[lang].direct;
      }

      const imageData = request.imageData.split(',')[1];
      const body = { "contents": [{ "parts": [ { "text": prompt_text }, { "inline_data": { "mime_type": "image/jpeg", "data": imageData } } ] }] };

      try {
        const response = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        if (!response.ok) {
           const errorData = await response.json();
           throw new Error(`Błąd API: ${errorData.error?.message || response.statusText}`);
        }
        const data = await response.json();
        if (data.candidates && data.candidates[0].content.parts[0]) {
            const geminiText = data.candidates[0].content.parts[0].text;
            sendResponse({ success: true, text: geminiText });
        } else {
            const safetyInfo = (data.promptFeedback && data.promptFeedback.blockReason) ? data.promptFeedback.blockReason : "Nieznany powód";
            throw new Error(`API nie zwróciło treści. Powód: ${safetyInfo}`);
        }
      } catch (error) {
        sendResponse({ success: false, error: error.message });
      }
    });
    
    return true;
  }
});