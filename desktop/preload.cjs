const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('studio', {
  openLink: (id) => ipcRenderer.invoke('open-link', id),
  theme: (theme) => ipcRenderer.send('theme', theme),
  pickCover: () => ipcRenderer.invoke('pick-cover'),
  cover: (id) => ipcRenderer.invoke('cover', id),
  detect: () => ipcRenderer.invoke('detect'),
  chooseApp: () => ipcRenderer.invoke('studio-app', false),
  resetApp: () => ipcRenderer.invoke('studio-app', true),
  choose: () => ipcRenderer.invoke('folder'),
  reset: () => ipcRenderer.invoke('reset'),
  read: (url) => ipcRenderer.invoke('url', url),
  install: (file, recipes) => ipcRenderer.invoke('install', file, recipes),
})
