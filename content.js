(function() {
    const STYLES = `
    :root {
        --font-main: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        --font-code: 'Courier New', Courier, monospace;
        --accent-blue: #8ab4f8;
        --light-bg: #ffffff; --light-text: #202124; --light-header-bg: #f1f2f4; --light-border: #dfe1e5; --light-shadow: rgba(0,0,0,0.15); --light-code-bg: #f1f2f4;
        --dark-bg: #2d2d2d; --dark-text: #e8eaed; --dark-header-bg: #202124; --dark-border: #3c4043; --dark-shadow: rgba(0,0,0,0.3); --dark-code-bg: #202124;
    }
    .gemini-result-box {
        font-family: var(--font-main); position: fixed; width: 480px; min-width: 380px; max-width: 90vw; min-height: 150px; max-height: 90vh;
        border-radius: 12px; z-index: 2147483647; display: flex; flex-direction: column; resize: both; overflow: hidden;
        transition: background-color 0.2s, color 0.2s, border 0.2s, box-shadow 0.2s;
    }
    .gemini-result-box.theme-light { background-color: var(--light-bg); color: var(--light-text); border: 1px solid var(--light-border); box-shadow: 0 10px 25px var(--light-shadow); }
    .gemini-result-box.theme-dark { background-color: var(--dark-bg); color: var(--dark-text); border: 1px solid var(--dark-border); box-shadow: 0 10px 25px var(--dark-shadow); }
    .gemini-result-header { padding: 10px 16px; cursor: move; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0; user-select: none; }
    .gemini-result-box.theme-light .gemini-result-header { background-color: var(--light-header-bg); border-bottom: 1px solid var(--light-border); }
    .gemini-result-box.theme-dark .gemini-result-header { background-color: var(--dark-header-bg); border-bottom: 1px solid var(--dark-border); }
    .gemini-result-title { font-weight: 600; font-size: 14px; }
    .gemini-result-header button { border: none; background: transparent; font-size: 22px; line-height: 1; cursor: pointer; padding: 4px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
    .gemini-result-box.theme-light .gemini-result-header button { color: #5f6368; }
    .gemini-result-box.theme-dark .gemini-result-header button { color: #969ba1; }
    .gemini-result-header button:hover { background-color: rgba(0,0,0,0.1); }
    .gemini-result-box.theme-dark .gemini-result-header button:hover { background-color: rgba(255,255,255,0.1); }
    .gemini-result-content { padding: 1px 16px 16px 16px; font-size: 15px; line-height: 1.6; overflow-y: auto; word-break: break-word; flex-grow: 1; }
    .gemini-result-content::-webkit-scrollbar { width: 8px; }
    .gemini-result-content::-webkit-scrollbar-track { background: transparent; }
    .gemini-result-content::-webkit-scrollbar-thumb { background-color: rgba(128, 128, 128, 0.4); border-radius: 4px; }
    .gemini-result-content::-webkit-scrollbar-thumb:hover { background-color: rgba(128, 128, 128, 0.6); }
    .gemini-result-content > *:first-child { margin-top: 16px; }
    .gemini-result-content h1, .gemini-result-content h2, .gemini-result-content h3 { margin: 24px 0 10px 0; line-height: 1.3; font-weight: 600; }
    .gemini-result-content p { margin-bottom: 12px; }
    .gemini-result-content ul, .gemini-result-content ol { padding-left: 25px; margin-bottom: 12px; }
    .gemini-result-content li { margin-bottom: 6px; }
    .gemini-result-content code { font-family: var(--font-code); border-radius: 4px; font-size: 0.9em; padding: 2px 6px; }
    .gemini-result-box.theme-light .gemini-result-content code { background-color: var(--light-code-bg); }
    .gemini-result-box.theme-dark .gemini-result-content code { background-color: var(--dark-code-bg); }
    .gemini-result-content pre { padding: 1em; border-radius: 8px; margin-bottom: 16px; overflow-x: auto; font-family: var(--font-code); }
    .gemini-result-content pre code { padding: 0; background: transparent !important; }
    .gemini-result-box.theme-light .gemini-result-content pre { background-color: #f1f2f4; color: #202124; }
    .gemini-result-box.theme-dark .gemini-result-content pre { background-color: #202124; color: #e8eaed; }
    .gemini-result-content blockquote { margin: 0 0 16px 0; padding-left: 16px; border-left: 4px solid var(--accent-blue); opacity: 0.8; }
    `;
    
    function injectStyles() {
        if (document.getElementById('gemini-extension-styles')) return;
        const styleSheet = document.createElement("style");
        styleSheet.id = 'gemini-extension-styles';
        styleSheet.innerText = STYLES;
        document.head.appendChild(styleSheet);
    }
    
    function showLoadingIndicator() {
        const indicator = document.createElement('div');
        indicator.id = 'gemini-loading';
        indicator.textContent = '🧠🧠🧠...';
        Object.assign(indicator.style, {
            position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)', padding: '10px 20px',
            backgroundColor: '#202124', color: '#e8eaed', borderRadius: '8px', zIndex: '2147483647',
            fontFamily: 'var(--font-main)', boxShadow: '0 4px 8px rgba(0,0,0,0.2)'
        });
        document.body.appendChild(indicator);
    }

    function removeLoadingIndicator() {
        const indicator = document.getElementById('gemini-loading');
        if (indicator) indicator.remove();
    }

    function isColorDark(bgColor) {
		if (bgColor && bgColor.startsWith('oklab')){
			return true;
		}
        if (!bgColor || !bgColor.startsWith('rgb')) {
            return false;
        }
		if (bgColor.startsWith('rgba')){
			return false;
		}
        const [r, g, b] = bgColor.match(/\d+/g).map(Number);
        const luminance = (0.299 * r + 0.587 * g + 0.114 * b);
        return luminance < 128;
    }

    function displayResult(text) {
        chrome.storage.sync.get({ selectedTheme: 'dark' }, (items) => {
            let theme = items.selectedTheme;

            if (theme === 'auto') {
                const bodyBgColor = window.getComputedStyle(document.body).backgroundColor;
                theme = isColorDark(bodyBgColor) ? 'dark' : 'light';
            }

            const resultBox = document.createElement('div');
            resultBox.className = `gemini-result-box theme-${theme}`;
            
            const boxWidth = 480;
            const margin = 20;

            // Obliczamy pozycję, aby okno pojawiło się w prawym dolnym rogu
            const topPosition = window.innerHeight - 800; // Przykładowa wysokość początkowa
            const leftPosition = window.innerWidth - boxWidth - margin;

            // Ustawiamy pozycję za pomocą top i left
            resultBox.style.top = `${topPosition < margin ? margin : topPosition}px`;
            resultBox.style.left = `${leftPosition < margin ? margin : leftPosition}px`;


            const header = document.createElement('div');
            header.className = 'gemini-result-header';
            
            const title = document.createElement('span');
            title.className = 'gemini-result-title';
            title.textContent = 'Odpowiedź Gemini';

            const closeButton = document.createElement('button');
            closeButton.innerHTML = '&times;';
            closeButton.onclick = () => resultBox.remove();

            header.appendChild(title);
            header.appendChild(closeButton);
            resultBox.appendChild(header);

            const content = document.createElement('div');
            content.className = 'gemini-result-content';
            
            if (window.marked && window.DOMPurify) {
                const dirtyHtml = window.marked.parse(text);
                content.innerHTML = window.DOMPurify.sanitize(dirtyHtml);
            } else {
                console.error("Błąd krytyczny: Biblioteki Marked.js lub DOMPurify nie zostały wstrzyknięte poprawnie.");
                content.innerHTML = text.replace(/\n/g, '<br>');
            }
            
            resultBox.appendChild(content);
            document.body.appendChild(resultBox);
            dragElement(resultBox);
        });
    }
	
    // --- ZMIANA: Przywracamy oryginalną funkcję przeciągania ---
    function dragElement(elmnt) {
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
        const header = elmnt.querySelector('.gemini-result-header'); 
        if (header) header.onmousedown = dragMouseDown;

        function dragMouseDown(e) {
            e.preventDefault();
            pos3 = e.clientX;
            pos4 = e.clientY;
            document.onmouseup = closeDragElement;
            document.onmousemove = elementDrag;
        }

        function elementDrag(e) {
            e.preventDefault();
            pos1 = pos3 - e.clientX;
            pos2 = pos4 - e.clientY;
            pos3 = e.clientX;
            pos4 = e.clientY;
            elmnt.style.top = `${elmnt.offsetTop - pos2}px`;
            elmnt.style.left = `${elmnt.offsetLeft - pos1}px`;
        }

        function closeDragElement() {
            document.onmouseup = null;
            document.onmousemove = null;
        }
    }
    
    // --- GŁÓWNA LOGIKA URUCHOMIENIOWA ---
    if (document.getElementById('selection-container-gemini')) return;
    
    injectStyles();

    const redCursorSVG = `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><path fill='none' stroke='rgba(0,0,0,0.5)' stroke-width='3' d='M16,0V12 M16,20V32 M0,16H12 M20,16H32'/><path fill='none' stroke='#FF0000' stroke-width='2' d='M16,0V32 M0,16H32'/><circle cx='16' cy='16' r='2' fill='#FF0000'/></svg>`;
    const customCursorUrl = `data:image/svg+xml;base64,${btoa(redCursorSVG)}`;

    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.top = '0';
    container.style.left = '0';
    container.style.width = '100vw';
    container.style.height = '100vh';
    container.style.zIndex = '2147483646';
    container.style.cursor = `url('${customCursorUrl}') 16 16, crosshair`;
    document.body.appendChild(container);

    const selectionBox = document.createElement('div');
    selectionBox.style.position = 'absolute';
    selectionBox.style.border = '1px dashed #FFFFFF';
    selectionBox.style.boxShadow = '0 0 0 9999px rgba(20, 20, 20, 0.55)';
    container.appendChild(selectionBox);

    let startX, startY, isDrawing = false;
    
    const handleEscapeKey = (e) => {
        if (e.key === "Escape") {
            if (container && document.body.contains(container)) {
                document.body.removeChild(container);
            }
            document.removeEventListener('keydown', handleEscapeKey);
        }
    };
    
    document.addEventListener('keydown', handleEscapeKey);

    container.addEventListener('mousedown', (e) => {
        e.preventDefault(); 
        startX = e.clientX;
        startY = e.clientY;
        selectionBox.style.left = `${startX}px`;
        selectionBox.style.top = `${startY}px`;
        selectionBox.style.width = '0px';
        selectionBox.style.height = '0px';
        isDrawing = true;
    });

    container.addEventListener('mousemove', (e) => {
        if (!isDrawing) return;
        const currentX = e.clientX;
        const currentY = e.clientY;
        const width = currentX - startX;
        const height = currentY - startY;
        selectionBox.style.width = `${Math.abs(width)}px`;
        selectionBox.style.height = `${Math.abs(height)}px`;
        selectionBox.style.left = `${(width > 0 ? startX : currentX)}px`;
        selectionBox.style.top = `${(height > 0 ? startY : currentY)}px`;
    });

    container.addEventListener('mouseup', (e) => {
        isDrawing = false;
        const rect = selectionBox.getBoundingClientRect();
        document.removeEventListener('keydown', handleEscapeKey);

        if (rect.width < 10 && rect.height < 10) {
            document.body.removeChild(container);
            return;
        }
        
        container.style.display = 'none';

        setTimeout(() => {
            chrome.runtime.sendMessage({ action: "captureVisibleTab" }, (response) => {
                if (chrome.runtime.lastError || !response || !response.success) {
                    if(document.body.contains(container)) {
                        document.body.removeChild(container);
                    }
                    return;
                }

                const fullImage = new Image();
                fullImage.onload = () => {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    canvas.width = rect.width;
                    canvas.height = rect.height;
                    ctx.drawImage(fullImage, rect.left, rect.top, rect.width, rect.height, 0, 0, rect.width, rect.height);
                    const imageDataUrl = canvas.toDataURL('image/jpeg', 0.9);
                    
                    showLoadingIndicator();
                    chrome.runtime.sendMessage({ action: "sendToGemini", imageData: imageDataUrl }, (geminiResponse) => {
                        removeLoadingIndicator();
                        if (geminiResponse.success) {
                            displayResult(geminiResponse.text, e.clientX, e.clientY);
                        } else {
                            alert(`Gemini: ${geminiResponse.error}`);
                        }
                    });
                };
                fullImage.src = response.dataUrl;
            });
        }, 50);

        document.body.removeChild(container);
    });
})();