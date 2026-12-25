// Groq API for rage bait detection + transformation

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile";
const REQUEST_TIMEOUT_MS = 10000; // the post stays blurred until we answer

function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(["groqApiKey", "learningTopic"], (items) => {
      resolve({
        apiKey: items.groqApiKey || "",
        topic: items.learningTopic || "",
      });
    });
  });
}

async function callGroq(apiKey, messages) {
  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature: 0.7,
      max_tokens: 512,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Groq API error ${response.status}: ${err}`);
  }

  const data = await response.json();
  return JSON.parse(data.choices[0].message.content.trim());
}

async function detectAndTransform(tweetText, topic) {
  const settings = await getSettings();
  if (!settings.apiKey || !settings.topic) {
    return { isRageBait: false, reason: "not configured" };
  }

  const systemPrompt = `You are a rage bait detector and content transformer.

Your job:
1. Determine if the given tweet is "rage bait" — content designed to provoke outrage, anger, or strong negative emotional reactions for engagement. This includes inflammatory hot takes, outrage farming, culture war provocation, bad faith arguments, and content that makes you want to angrily reply.
2. If it IS rage bait, rewrite it as a short, interesting insight about the user's chosen learning topic. Keep the same approximate length. Make it genuinely interesting and educational — something that would make the user think "huh, cool" instead of feeling angry.

Respond with JSON:
{
  "is_rage_bait": true/false,
  "transformed": "the rewritten text (only if rage bait, otherwise empty string)",
  "original_vibe": "2-3 word description of the original emotion (e.g. 'outrage farming', 'culture war bait', 'inflammatory take')"
}`;

  const userPrompt = `Learning topic: "${topic}"

Tweet: "${tweetText}"`;

  return await callGroq(settings.apiKey, [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ]);
}

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "detectAndTransform") {
    getSettings().then((settings) => {
      if (!settings.apiKey || !settings.topic) {
        sendResponse({
          is_rage_bait: false,
          error: "Extension not configured. Set your Groq API key and learning topic in options.",
        });
        return;
      }

      detectAndTransform(request.tweetText, settings.topic)
        .then((result) => sendResponse(result))
        .catch((err) => {
          console.error("Rage Bait Transformer error:", err);
          sendResponse({ is_rage_bait: false, error: err.message });
        });
    });

    return true; // Keep message channel open for async response
  }
});

// Open options on extension icon click
chrome.action.onClicked.addListener(() => {
  chrome.runtime.openOptionsPage();
});
