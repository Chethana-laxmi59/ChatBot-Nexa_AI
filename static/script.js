
const input = document.getElementById("userInput");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const sendButton = document.getElementById("sendButton");

function addMessage(text, sender) {
    const message = document.createElement("div");
    message.className = `message ${sender}`;

    if (sender === "bot") {
        const avatar = document.createElement("div");
        avatar.className = "message-avatar";
        avatar.textContent = "N";
        message.appendChild(avatar);
    }

    const content = document.createElement("div");
    content.className = "message-content";
    content.textContent = text;

    message.appendChild(content);
    messages.appendChild(message);

    document.getElementById("chatArea").scrollTop =
        document.getElementById("chatArea").scrollHeight;
}

async function sendMessage() {
    const message = input.value.trim();

    if (!message || sendButton.disabled) return;

    welcome.style.display = "none";

    addMessage(message, "user");
    input.value = "";
    input.style.height = "auto";

    sendButton.disabled = true;

    const loading = document.createElement("div");
    loading.className = "typing";
    loading.textContent = "NEXA is thinking...";
    messages.appendChild(loading);

    try {
        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.reply || "Request failed");
        }

        addMessage(data.reply || "I couldn't generate a response.", "bot");

    } catch (error) {
    addMessage(
        error.message || "Something went wrong. Please try again.",
        "bot"
    );

    console.error("Chat error:", error);

    } finally {
        loading.remove();
        sendButton.disabled = false;
        input.focus();
    }
}

function suggest(message) {
    input.value = message;
    sendMessage();
}

function clearChat() {
    messages.innerHTML = "";
    welcome.style.display = "block";
    input.value = "";
    input.focus();
}

input.addEventListener("keydown", function(event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

input.addEventListener("input", function() {
    input.style.height = "auto";
    input.style.height = input.scrollHeight + "px";
});
