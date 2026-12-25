// Content script: detect posts on supported sites and send for transformation

const PROCESSED_ATTR = "data-rbt-processed";
const TRANSFORMED_CLASS = "rbt-transformed";

// Per-site config: how to find posts and their text
const SITE_CONFIGS = {
  "x.com": {
    postSelector: '[data-testid="tweet"]',
    textSelector: '[data-testid="tweetText"]',
    name: "twitter",
  },
  "twitter.com": {
    postSelector: '[data-testid="tweet"]',
    textSelector: '[data-testid="tweetText"]',
    name: "twitter",
  },
  "www.reddit.com": {
    postSelector: 'shreddit-post, [data-testid="post-container"]',
    textSelector: '[slot="text-body"], [data-click-id="text"] p, .md p',
    name: "reddit",
  },
  "www.facebook.com": {
    postSelector: '[data-ad-preview="message"], [data-ad-comet-preview="message"], div[dir="auto"][style*="text-align"]',
    textSelector: 'div[dir="auto"]',
    name: "facebook",
  },
  "www.threads.net": {
    postSelector: '[data-pressable-container="true"]',
    textSelector: 'span[dir="auto"]',
    name: "threads",
  },
  "www.threads.com": {
    postSelector: '[data-pressable-container="true"]',
    textSelector: 'span[dir="auto"]',
    name: "threads",
  },
  "www.linkedin.com": {
    postSelector: ".feed-shared-update-v2",
    textSelector: ".feed-shared-text__text-view, .break-words",
    name: "linkedin",
  },
};

function getSiteConfig() {
  const hostname = window.location.hostname;
  return SITE_CONFIGS[hostname] || null;
}

function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

function getPostText(postEl, config) {
  const textEl = postEl.querySelector(config.textSelector);
  if (!textEl) return { text: "", element: null };
  return { text: textEl.innerText.trim(), element: textEl };
}

function transformPostInPlace(postEl, textEl, result) {
  // Save original text
  postEl.setAttribute("data-rbt-original", textEl.innerText);
  postEl.setAttribute("data-rbt-transformed", result.transformed);

  // Replace text
  textEl.innerText = result.transformed;

  // Add visual indicator
  postEl.classList.add(TRANSFORMED_CLASS);

  // Add badge
  const badge = document.createElement("div");
  badge.className = "rbt-badge";
  // Built with textContent: the label is model output influenced by the post, so it must never be parsed as HTML
  const icon = document.createElement("span");
  icon.className = "rbt-badge-icon";
  icon.textContent = "\u2728";
  const label = document.createElement("span");
  label.className = "rbt-badge-label";
  label.textContent = `transformed from: ${result.original_vibe || "rage bait"}`;
  badge.append(icon, " ", label);
  badge.title = "Click to see original";
  badge.addEventListener("click", () => {
    toggleOriginal(postEl, textEl);
  });

  textEl.parentElement.insertBefore(badge, textEl);
}

function toggleOriginal(postEl, textEl) {
  if (postEl.classList.contains("rbt-showing-original")) {
    textEl.innerText = postEl.getAttribute("data-rbt-transformed");
    postEl.classList.remove("rbt-showing-original");
  } else {
    textEl.innerText = postEl.getAttribute("data-rbt-original");
    postEl.classList.add("rbt-showing-original");
  }
}

async function processPost(postEl, config) {
  if (postEl.hasAttribute(PROCESSED_ATTR)) return;
  postEl.setAttribute(PROCESSED_ATTR, "true");

  const { text, element: textEl } = getPostText(postEl, config);
  if (!text || text.length < 20 || !textEl) return;

  // Blur text immediately while we check
  textEl.classList.add("rbt-pending");

  console.log("[RBT] Processing post:", text.substring(0, 60) + "...");

  try {
    const result = await chrome.runtime.sendMessage({
      action: "detectAndTransform",
      tweetText: text,
    });

    console.log("[RBT] Result:", result);

    if (result && result.is_rage_bait && result.transformed) {
      console.log("[RBT] Rage bait detected! Transforming...");
      transformPostInPlace(postEl, textEl, result);
    }
  } catch (err) {
    console.error("[RBT] Error processing post:", err);
  }

  // Reveal — either transformed content or safe original
  textEl.classList.remove("rbt-pending");
}

function findAndProcessPosts(config) {
  const posts = document.querySelectorAll(
    `${config.postSelector}:not([${PROCESSED_ATTR}])`
  );
  console.log(`[RBT] Found ${posts.length} new posts to process`);
  posts.forEach((post, i) => {
    setTimeout(() => processPost(post, config), i * 300);
  });
}

function init() {
  const config = getSiteConfig();
  if (!config) {
    console.log("[RBT] Site not supported:", window.location.hostname);
    return;
  }

  // Check if this site is enabled
  chrome.storage.sync.get(["enabledSites"], (items) => {
    const enabled = items.enabledSites || {
      twitter: true,
      reddit: true,
      facebook: true,
      threads: true,
      linkedin: true,
    };

    if (!enabled[config.name]) {
      console.log(`[RBT] ${config.name} is disabled in settings`);
      return;
    }

    console.log(`[RBT] Active on ${config.name} (${window.location.hostname})`);

    // Watch for new posts
    const observer = new MutationObserver(
      debounce(() => findAndProcessPosts(config), 800)
    );

    const target = document.querySelector("main") || document.body;
    observer.observe(target, { childList: true, subtree: true });

    // Process posts already on screen
    findAndProcessPosts(config);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
