function aplicarVolume(v, media = null, forced = false) {
  if (media) {
    const menorVolume = !forced ? Math.min(v, media.volume) : v;
    media.volume = menorVolume;
  } else {
    const medias = document.querySelectorAll("video, audio");
    medias.forEach(m => {
      const menorVolume = !forced ? Math.min(v, m.volume) : v;
      m.volume = menorVolume;
    });
  }
}

const storageKey = "vol_" + getUrlKey(window.location.href);

chrome.storage.local.get(storageKey).then(result => {
  const volume = result[storageKey] !== undefined ? result[storageKey] : 0;
  aplicarVolume(volume);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes[storageKey]) {
    aplicarVolume(changes[storageKey].newValue);
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "setVolume") {
    aplicarVolume(msg.volume, null, true);
    chrome.storage.local.set({ [storageKey]: msg.volume });
  }
});

function getUrlKey(url) {
  try {
    const u = new URL(url);    
    return u.hostname;
  } catch (e) {
    return url.split("/").slice(0, 3).join("/");
  }
}

const observer = new MutationObserver((mutations) => {
  mutations.forEach(mutation => {
    mutation.addedNodes.forEach(node => {
      if (node.tagName === "VIDEO" || node.tagName === "AUDIO") {
        chrome.storage.local.get(storageKey).then(result => {
          const volume = result[storageKey] !== undefined ? result[storageKey] : 0;
          aplicarVolume(volume, node);
        });
      } else if (node.querySelectorAll) {
        const medias = node.querySelectorAll("video, audio");
        if (medias.length > 0) {
          chrome.storage.local.get(storageKey).then(result => {
            const volume = result[storageKey] !== undefined ? result[storageKey] : 0;
            medias.forEach(m => aplicarVolume(volume, m));
          });
        }
      }
    });
  });
});

observer.observe(document.body, { childList: true, subtree: true });