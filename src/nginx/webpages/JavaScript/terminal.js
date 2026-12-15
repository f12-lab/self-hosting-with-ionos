// Terminal de bienvenida: escribe las piezas de cada línea letra a letra.
// Si el usuario prefiere movimiento reducido, el contenido aparece completo.
(() => {
    const term = document.getElementById('terminal');
    if (!term) return;

    const lines = Array.from(term.querySelectorAll('.terminal-line'));
    if (!lines.length) return;

    const textParts = Array.from(term.querySelectorAll('.t-text'));
    const cursor = document.createElement('span');
    cursor.className = 'cursor';
    cursor.setAttribute('aria-hidden', 'true');

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
        if (textParts.length) textParts[textParts.length - 1].appendChild(cursor);
        return;
    }

    const parts = lines.map(line => Array.from(line.children).map(el => ({
        el,
        lead: el.classList.contains('t-lead'),
        text: el.classList.contains('t-lead') ? '' : el.textContent,
        slow: el.hasAttribute('data-slow')
    })));

    // Reserva la altura para evitar saltos mientras se escribe el texto.
    term.style.minHeight = `${Math.ceil(term.getBoundingClientRect().height)}px`;

    parts.flat().forEach(part => {
        if (part.lead) {
            part.el.style.visibility = 'hidden';
        } else {
            part.el.textContent = '';
        }
    });

    const sleep = ms => new Promise(resolve => window.setTimeout(resolve, ms));
    const delay = (char, slow) => {
        if (slow) return 80 + Math.random() * 70;
        if (char === '.') return 12;
        if (char === ' ') return 20;
        return 25 + Math.random() * 35;
    };

    (async () => {
        await sleep(500);

        for (const line of parts) {
            for (const part of line) {
                if (part.lead) {
                    part.el.style.visibility = 'visible';
                    await sleep(120);
                    continue;
                }

                const textNode = document.createTextNode('');
                part.el.appendChild(textNode);
                part.el.appendChild(cursor);

                for (const char of part.text) {
                    textNode.data += char;
                    await sleep(delay(char, part.slow));
                }
            }

            await sleep(line.some(part => part.slow) ? 800 : 350);
        }

        term.style.minHeight = '';
    })();
})();
