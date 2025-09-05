function criarControlador(aba) {
  const container = document.createElement("div");
  container.style.marginBottom = "10px";

  const titulo = document.createElement("span");
  titulo.textContent = `${aba.url.replace('https://','').replace('http://','').split('/')[0]}`;
  container.appendChild(titulo);

  const input = document.createElement("input");
  input.type = "range";
  input.min = 0;
  input.max = 100;
  input.value = 100;

  const storageKey = "vol_" + getUrlKey(aba.url);

  const volume = document.createElement("span");
  volume.textContent = `${input.value}%`;

  browser.storage.local.get(storageKey).then((result) => {
    let savedVolume = 1;
    if (result[storageKey] !== undefined) {
      savedVolume = result[storageKey];
      input.value = savedVolume * 100;
    }

    browser.tabs
      .sendMessage(aba.id, {
        action: "setVolume",
        volume: savedVolume,
      })
      .catch((error) => console.error("Could not send message:", error));

    volume.textContent = `${savedVolume * 100}%`;
  });

  input.addEventListener("input", () => {
    const volumeValue = input.value / 100;

    browser.tabs
      .sendMessage(aba.id, {
        action: "setVolume",
        volume: volumeValue,
      })
      .catch((err) => console.error(err));

    const storageKey = "vol_" + getUrlKey(aba.url);
    browser.storage.local.set({ [storageKey]: volumeValue });

    volume.textContent = `${input.value}%`;
  });

  const containerInput = document.createElement("div");
  containerInput.style.display = "flex";
  containerInput.style.gap = "10px";

  containerInput.appendChild(input);
  containerInput.appendChild(volume);
  container.appendChild(containerInput);

  return container;
}

browser.tabs
  .query({})
  .then((abas) => {
    const divAbas = document.getElementById("abas");
    abas.forEach((aba) => {
      divAbas.appendChild(criarControlador(aba));
    });
  })
  .catch((error) => console.error("Could not query tabs:", error));

function getUrlKey(url) {
  try {
    const u = new URL(url);
    return u.hostname;
  } catch (e) {
    return url.split("/").slice(0, 3).join("/");
  }
}
