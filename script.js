const tunaForm = document.getElementById("tuna-form");
const foodQuestion = document.getElementById("food-question");
const chatBox = document.getElementById("chat-box");
const askButton = tunaForm.querySelector("button");

tunaForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const question = foodQuestion.value.trim();
    if (!question) return;

    showMessage(question, "user");
    foodQuestion.value = "";
    askButton.disabled = true;
    askButton.textContent = "Thinking...";

    const loadingMessage = showMessage("TUNA is thinking...", "bot");

    try {
        const response = await fetch("/api/ask", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Server error: " + response.status);
        }

        loadingMessage.textContent = data.answer;
    } catch (error) {
        console.error("TUNA Error:", error);
        loadingMessage.textContent =
            "Sorry! TUNA couldn't answer right now. Check console for details.";
    } finally {
        askButton.disabled = false;
        askButton.textContent = "Ask TUNA";
        foodQuestion.focus();
        chatBox.scrollTop = chatBox.scrollHeight;
    }
});

function showMessage(message, sender) {
    const messageElement = document.createElement("div");
    messageElement.className = sender === "user" ? "user-message" : "bot-message";
    messageElement.textContent = message;
    chatBox.appendChild(messageElement);
    chatBox.scrollTop = chatBox.scrollHeight;
    return messageElement;
}
