const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("native", {
  setCount: (n) => ipcRenderer.send("count", n),
  hideQuick: () => ipcRenderer.send("hide-quick")
});
