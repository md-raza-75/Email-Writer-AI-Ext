console.log("Email Writer");

function getEmailContent() {
    const selectors = [
        '.h7',
        '.a3s.aiL',
        '.gmail_quote',
        '[role="presentation"]'
    ];
    for (const selector of selectors) {
        const content = document.querySelector(selector);
        if (content) {
            return content.innerText.trim();
        }
    }
    return '';
}

function findComposeToolbar() {
    const selectors = ['.btC', '.aDh', '[role="toolbar"]', '.gU.Up'];
    for (const selector of selectors) {
        const toolbar = document.querySelector(selector);
        if (toolbar) {
            console.log("✅ Toolbar found with selector:", selector);
            return toolbar;
        }
    }
    return null;
}

function createAIButton() {
    const button = document.createElement('div');
    button.className = 'T-I J-J5-Ji aoO v7 T-I-atI L3 ai-reply-button';

    // Gmail-like styling + custom color
    button.style.marginRight = '8px';
    button.style.backgroundColor = '#28a745'; // ✅ Green color
    button.style.color = 'white';
    button.style.fontWeight = 'bold';
    button.style.borderRadius = '4px';
    button.style.padding = '0 12px';
    button.style.cursor = 'pointer';

    button.innerHTML = '✨ AI Reply';
    button.setAttribute('role', 'button');
    button.setAttribute('data-tooltip', 'Generate AI Reply');

    return button;
}

function injectButton() {
    const existingButton = document.querySelector('.ai-reply-button');
    if (existingButton) {
        existingButton.remove();
    }
    const toolbar = findComposeToolbar();
    if (!toolbar) {
        console.log("❌ Toolbar not found");
        return;
    }
    console.log("Toolbar found, injecting AI Reply button...");
    const button = createAIButton();

    button.addEventListener('click', async () => {
        try {
            button.innerHTML = '⏳ Generating...';
            button.disabled = true;

            const emailContent = getEmailContent();
            console.log("📩 Email Content:", emailContent);

            const response = await fetch("http://localhost:9091/api/email/generate", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    emailContent: emailContent,
                    tone: "professional"
                })
            });

            if (!response.ok) {
                throw new Error("❌ API Request Failed");
            }

            const generatedReply = await response.text();
            console.log("🤖 Generated Reply:", generatedReply);

            const composeBox = document.querySelector(
                '[role="textbox"][g_editable="true"]'
            );

            if (composeBox) {
                composeBox.focus();
                document.execCommand("insertText", false, generatedReply);
            }

            button.innerHTML = '✨ AI Reply';
            button.disabled = false;

        } catch (error) {
            console.error("⚠️ Error generating reply:", error);
            button.innerHTML = '✨ AI Reply';
            button.disabled = false;
        }
    });

    toolbar.insertBefore(button, toolbar.firstChild);
}

const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        const addedNodes = Array.from(mutation.addedNodes);

        const hasComposeElements = addedNodes.some(node =>
            node.nodeType === Node.ELEMENT_NODE &&
            (node.matches('.aDh, .btC, [role="dialog"]') ||
             node.querySelector('.aDh, .btC, [role="dialog"]'))
        );

        if (hasComposeElements) {
            console.log("📩 Compose Window Detected.");
            setTimeout(injectButton, 500);
        }
    }
});

observer.observe(document.body, {
    childList: true,
    subtree: true
});
