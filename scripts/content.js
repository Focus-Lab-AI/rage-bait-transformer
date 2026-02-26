// Content script: detect tweets and send for transformation

const PROCESSED_ATTR = "data-rbt-processed";
const TRANSFORMED_CLASS = "rbt-transformed";

// Debounce to avoid hammering the API during fast scrolling
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

function getTweetTextElement(tweetEl) {
  return tweetEl.querySelector('[data-testid="tweetText"]');
}

function getTweetText(tweetEl) {
  const textEl = getTweetTextElement(tweetEl);
  if (!textEl) return "";
  return textEl.innerText.trim();
}

function transformTweetInPlace(tweetEl, result) {
  const textEl = getTweetTextElement(tweetEl);
  if (!textEl) return;

  // Save original text
  tweetEl.setAttribute("data-rbt-original", textEl.innerText);

  // Replace text
  textEl.innerText = result.transformed;

  // Add visual indicator
  tweetEl.classList.add(TRANSFORMED_CLASS);

  // Add a small badge
  const badge = document.createElement("div");
  badge.className = "rbt-badge";
  badge.innerHTML = `<span class="rbt-badge-icon">&#x2728;</span> <span class="rbt-badge-label">transformed from: ${result.original_vibe || "rage bait"}</span>`;
  badge.title = "Click to see original";
  badge.addEventListener("click", () => {
    toggleOriginal(tweetEl, textEl);
  });

  textEl.parentElement.insertBefore(badge, textEl);
}

function toggleOriginal(tweetEl, textEl) {
  const original = tweetEl.getAttribute("data-rbt-original");
  const current = textEl.innerText;

  if (tweetEl.classList.contains("rbt-showing-original")) {
    // Switch back to transformed
    textEl.innerText = tweetEl.getAttribute("data-rbt-transformed");
    tweetEl.classList.remove("rbt-showing-original");
  } else {
    // Show original
    tweetEl.setAttribute("data-rbt-transformed", current);
    textEl.innerText = original;
    tweetEl.classList.add("rbt-showing-original");
  }
}

async function processTweet(tweetEl) {
  if (tweetEl.hasAttribute(PROCESSED_ATTR)) return;
  tweetEl.setAttribute(PROCESSED_ATTR, "true");

  const text = getTweetText(tweetEl);
  if (!text || text.length < 20) return; // Skip very short tweets

  try {
    const result = await chrome.runtime.sendMessage({
      action: "detectAndTransform",
      tweetText: text,
    });

    if (result && result.is_rage_bait && result.transformed) {
      transformTweetInPlace(tweetEl, result);
    }
  } catch (err) {
    console.error("RBT: Error processing tweet:", err);
  }
}

function findAndProcessTweets() {
  const tweets = document.querySelectorAll(
    `[data-testid="tweet"]:not([${PROCESSED_ATTR}])`
  );
  // Process tweets with a small stagger to avoid API rate limits
  tweets.forEach((tweet, i) => {
    setTimeout(() => processTweet(tweet), i * 200);
  });
}

// Watch for new tweets appearing in the feed
const observer = new MutationObserver(
  debounce(() => {
    findAndProcessTweets();
  }, 500)
);

// Start observing once the timeline is ready
function init() {
  const timeline =
    document.querySelector('[aria-label="Timeline: Your Home Timeline"]') ||
    document.querySelector("main") ||
    document.body;

  observer.observe(timeline, {
    childList: true,
    subtree: true,
  });

  // Process any tweets already on screen
  findAndProcessTweets();
}

// Twitter/X is an SPA — wait for content to load
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
