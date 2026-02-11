// Plik: options.js

// 1. Definicja dostępnych modeli (ID API oraz klucz do tłumaczenia)
// Tutaj możesz łatwo dodawać lub usuwać modele w przyszłości
const availableModels = [
    { id: 'gemini-1.5-flash', i18n: 'model_1_5_flash' },
    { id: 'gemini-2.0-flash-exp', i18n: 'model_2_0_flash' },
    { id: 'gemini-2.5-flash', i18n: 'model_2_5_flash' }, // Nowy model
    { id: 'gemini-2.5-pro', i18n: 'model_2_5_pro' }       // Nowy model
];

const translations = {
    pl: {
        optionsTitle: "Opcje Gemini Solver", apiKeyLabel: "Twój Klucz API Gemini:", responseMode: "Tryb odpowiedzi",
        modeAdvanced: "Zaawansowany (szczegółowa analiza)", modeSimple: "Proste odpowiedzi (wyjaśnienie dla laika)",
        modeDirect: "Sama odpowiedź (bezpośrednio i na temat)", modeCustom: "Własny prompt", customPromptLabel: "Treść własnego promptu:",
        customPromptPlaceholder: "Wpisz tutaj swoje polecenie systemowe...", language: "Język", saveSettings: "Zapisz ustawienia",
        settingsSaved: "Ustawienia zostały zapisane!", modelSelection: "Model API", 
        // Tłumaczenia modeli
        model_1_5_flash: "1.5 Flash",
        model_2_0_flash: "2.0 Flash (Exp)",
        model_2_5_flash: "2.5 Flash",
        model_2_5_pro: "2.5 Pro",
        theme: "Motyw", themeLight: "Jasny", themeDark: "Ciemny", themeAuto: "Auto"
    },
    en: {
        optionsTitle: "Gemini Solver Options", apiKeyLabel: "Your Gemini API Key:", responseMode: "Response Mode",
        modeAdvanced: "Advanced (detailed analysis)", modeSimple: "Simple Answers (for a layman)",
        modeDirect: "Just the Answer (direct and to the point)", modeCustom: "Custom Prompt", customPromptLabel: "Your custom prompt content:",
        customPromptPlaceholder: "Enter your system prompt here...", language: "Language", saveSettings: "Save Settings",
        settingsSaved: "Settings have been saved!", modelSelection: "Model API", 
        // Translations for models
        model_1_5_flash: "1.5 Flash",
        model_2_0_flash: "2.0 Flash (Exp)",
        model_2_5_flash: "2.5 Flash",
        model_2_5_pro: "2.5 Pro",
        theme: "Theme", themeLight: "Light", themeDark: "Dark", themeAuto: "Auto"
    }
};

function applyTranslations(lang) {
    const langPack = translations[lang] || translations.en;
    document.querySelectorAll('[data-i18n]').forEach(elem => {
        const key = elem.getAttribute('data-i18n');
        if (langPack[key]) elem.textContent = langPack[key];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(elem => {
        const key = elem.getAttribute('data-i18n-placeholder');
        if (langPack[key]) elem.placeholder = langPack[key];
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const saveButton = document.getElementById('save');
    const apiKeyInput = document.getElementById('api-key');
    const statusDiv = document.getElementById('status');
    const modeRadios = document.querySelectorAll('input[name="mode"]');
    const customPromptContainer = document.getElementById('custom-prompt-container');
    const customPromptText = document.getElementById('custom-prompt-text');
    const languageSelect = document.getElementById('language-select');
    const modelSelect = document.getElementById('model-select');
    const themeRadios = document.querySelectorAll('input[name="theme"]');

    // --- NOWA FUNKCJA: Generowanie listy modeli w HTML ---
    function populateModelSelect() {
        // Wyczyść istniejące opcje (jeśli są jakieś w HTML)
        modelSelect.innerHTML = '';
        
        availableModels.forEach(model => {
            const option = document.createElement('option');
            option.value = model.id;
            // Ustawiamy atrybut data-i18n, aby applyTranslations zadziałało później
            option.setAttribute('data-i18n', model.i18n);
            // Domyślny tekst (zostanie nadpisany przez tłumaczenie, ale warto go mieć)
            option.textContent = translations.en[model.i18n]; 
            modelSelect.appendChild(option);
        });
    }

    function applyTheme(theme) {
        document.body.className = `theme-${theme}`;
    }

    function toggleCustomPromptField() {
        customPromptContainer.style.display = document.getElementById('mode-custom').checked ? 'block' : 'none';
    }

    function saveAllOptions() {
        const settings = {
            apiKey: apiKeyInput.value,
            customPromptText: customPromptText.value,
            selectedLang: languageSelect.value,
            selectedModelApi: modelSelect.value,
            selectedMode: document.querySelector('input[name="mode"]:checked').value,
            selectedTheme: document.querySelector('input[name="theme"]:checked').value
        };

        chrome.storage.sync.set(settings, () => {
            statusDiv.textContent = translations[settings.selectedLang].settingsSaved;
            statusDiv.classList.add('visible');
            setTimeout(() => { statusDiv.classList.remove('visible'); }, 2000);
        });
    }

    function restoreOptions() {
        chrome.storage.sync.get({ 
            apiKey: '', 
            selectedMode: 'direct',
            customPromptText: '',
            selectedLang: 'en',
            selectedModelApi: 'gemini-2.0-flash-exp', // Domyślny model
            selectedTheme: 'dark'
        }, (items) => {
            apiKeyInput.value = items.apiKey;
            customPromptText.value = items.customPromptText;
            languageSelect.value = items.selectedLang;
            
            // Ustawienie modelu (jeśli zapisany model już nie istnieje, wybierz pierwszy z listy)
            if (availableModels.some(m => m.id === items.selectedModelApi)) {
                modelSelect.value = items.selectedModelApi;
            } else {
                modelSelect.value = availableModels[0].id;
            }

            // Obsługa radio buttonów
            const modeRadio = document.querySelector(`input[name="mode"][value="${items.selectedMode}"]`);
            if (modeRadio) modeRadio.checked = true;

            const themeRadio = document.querySelector(`input[name="theme"][value="${items.selectedTheme}"]`);
            if (themeRadio) themeRadio.checked = true;
            
            applyTheme(items.selectedTheme);
            applyTranslations(items.selectedLang);
            toggleCustomPromptField();
        });
    }

    // Inicjalizacja
    populateModelSelect(); // Najpierw zbuduj listę select
    
    saveButton.addEventListener('click', saveAllOptions);
    
    modeRadios.forEach(radio => radio.addEventListener('change', () => {
        toggleCustomPromptField();
        chrome.storage.sync.set({ selectedMode: radio.value });
    }));
    
    modelSelect.addEventListener('change', () => {
        chrome.storage.sync.set({ selectedModelApi: modelSelect.value });
    });

    languageSelect.addEventListener('change', () => {
        const newLang = languageSelect.value;
        applyTranslations(newLang);
        chrome.storage.sync.set({ selectedLang: newLang });
    });
    
    themeRadios.forEach(radio => radio.addEventListener('change', () => {
        const newTheme = radio.value;
        applyTheme(newTheme);
        chrome.storage.sync.set({ selectedTheme: newTheme });
    }));
    
    restoreOptions();
});