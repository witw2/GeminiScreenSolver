const translations = {
    pl: {
        responseMode: "Tryb odpowiedzi", modeAdvanced: "Zaawansowany", modeSimple: "Prosty", modeDirect: "Bezpośredni",
        modeCustom: "Własny", openFullSettings: "Pełne ustawienia", popupTitle: "Szybkie ustawienia",
        customPromptLabel: "Własny prompt:", customPromptPlaceholder: "Wpisz polecenie..."
    },
    en: {
        responseMode: "Response Mode", modeAdvanced: "Advanced", modeSimple: "Simple", modeDirect: "Direct",
        modeCustom: "Custom", openFullSettings: "Full Settings", popupTitle: "Quick Settings",
        customPromptLabel: "Custom prompt:", customPromptPlaceholder: "Enter command..."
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
    const radios = document.querySelectorAll('input[name="mode"]');
    const customPromptContainer = document.getElementById('custom-prompt-container-popup');
    const customPromptText = document.getElementById('custom-prompt-text-popup');

    function toggleCustomPromptField() {
        customPromptContainer.style.display = document.getElementById('mode-custom').checked ? 'block' : 'none';
    }

    function saveSettings() {
        chrome.storage.sync.set({
            selectedMode: document.querySelector('input[name="mode"]:checked').value,
            customPromptText: customPromptText.value
        });
    }

    function restoreSettings() {
        chrome.storage.sync.get({ 
            selectedMode: 'direct',
            selectedLang: 'en',
            customPromptText: '',
            selectedTheme: 'dark'
        }, (items) => {
            document.body.className = `theme-${items.selectedTheme}`;
            applyTranslations(items.selectedLang);
            document.querySelector(`input[name="mode"][value="${items.selectedMode}"]`).checked = true;
            customPromptText.value = items.customPromptText;
            toggleCustomPromptField();
        });
    }

    restoreSettings();

    radios.forEach(radio => radio.addEventListener('change', () => {
        toggleCustomPromptField();
        saveSettings();
    }));
    customPromptText.addEventListener('input', saveSettings);

    document.getElementById('settings-link').addEventListener('click', () => {
        chrome.runtime.openOptionsPage();
    });
});