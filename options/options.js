function saveOptions() {
  const apiKey = document.getElementById("apiKey").value;
  const topic = document.getElementById("topic").value;

  chrome.storage.sync.set({ groqApiKey: apiKey, learningTopic: topic }, () => {
    const saved = document.getElementById("saved");
    saved.classList.add("show");
    setTimeout(() => saved.classList.remove("show"), 2000);
  });
}

function restoreOptions() {
  chrome.storage.sync.get(["groqApiKey", "learningTopic"], (items) => {
    document.getElementById("apiKey").value = items.groqApiKey || "";
    document.getElementById("topic").value = items.learningTopic || "";
  });
}

document.addEventListener("DOMContentLoaded", restoreOptions);
document.getElementById("save").addEventListener("click", saveOptions);
