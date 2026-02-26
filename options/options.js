const SITE_IDS = ["twitter", "reddit", "facebook", "threads", "linkedin"];

function saveOptions() {
  const apiKey = document.getElementById("apiKey").value;
  const topic = document.getElementById("topic").value;

  const enabledSites = {};
  SITE_IDS.forEach((site) => {
    enabledSites[site] = document.getElementById(`site-${site}`).checked;
  });

  chrome.storage.sync.set(
    { groqApiKey: apiKey, learningTopic: topic, enabledSites },
    () => {
      const saved = document.getElementById("saved");
      saved.classList.add("show");
      setTimeout(() => saved.classList.remove("show"), 2000);
    }
  );
}

function restoreOptions() {
  chrome.storage.sync.get(
    ["groqApiKey", "learningTopic", "enabledSites"],
    (items) => {
      document.getElementById("apiKey").value = items.groqApiKey || "";
      document.getElementById("topic").value = items.learningTopic || "";

      const enabled = items.enabledSites || {
        twitter: true,
        reddit: true,
        facebook: true,
        threads: true,
        linkedin: true,
      };
      SITE_IDS.forEach((site) => {
        document.getElementById(`site-${site}`).checked =
          enabled[site] !== false;
      });
    }
  );
}

document.addEventListener("DOMContentLoaded", restoreOptions);
document.getElementById("save").addEventListener("click", saveOptions);
