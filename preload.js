const {
  contextBridge,
  ipcRenderer
} = require("electron");


contextBridge.exposeInMainWorld(
  "notesAPI",
  {

    getAll: () =>
      ipcRenderer.invoke(
        "notes:getAll"
      ),

    set: (
      date,
      text
    ) =>
      ipcRenderer.invoke(
        "notes:set",
        date,
        text
      ),

    delete: (
      date
    ) =>
      ipcRenderer.invoke(
        "notes:delete",
        date
      )

  }
);


contextBridge.exposeInMainWorld(
  "settingsAPI",
  {

    get: () =>
      ipcRenderer.invoke(
        "settings:get"
      ),

    setScale: (
      scale
    ) =>
      ipcRenderer.invoke(
        "settings:setScale",
        scale
      ),

    setAlwaysOnTop: (
      enabled
    ) =>
      ipcRenderer.invoke(
        "settings:setAlwaysOnTop",
        enabled
      ),

    onScaleChanged: (
      callback
    ) => {

      ipcRenderer.on(
        "settings:scaleChanged",
        (_event, scale) => {

          callback(scale);

        }
      );

    }

  }
);