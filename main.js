const {
  app,
  BrowserWindow,
  ipcMain,
  screen,
  Tray,
  Menu
} = require("electron");

const path = require("path");
const fs = require("fs").promises;


/*
|--------------------------------------------------------------------------
| Window configuration
|--------------------------------------------------------------------------
*/

const BASE_WIDTH = 420;
const BASE_HEIGHT = 500;

const ALLOWED_SCALES = [
  70,
  80,
  100,
  150
];

let mainWindow = null;
let tray = null;
let isApplyingScale = false;
let isQuitting = false;


/*
|--------------------------------------------------------------------------
| Data paths
|--------------------------------------------------------------------------
*/

function getNotesFilePath() {

  return path.join(
    app.getPath("userData"),
    "notes.json"
  );

}


function getSettingsFilePath() {

  return path.join(
    app.getPath("userData"),
    "settings.json"
  );

}


/*
|--------------------------------------------------------------------------
| Generic JSON helpers
|--------------------------------------------------------------------------
*/

async function readJsonFile(
  filePath,
  fallback
) {

  try {

    const contents =
      await fs.readFile(
        filePath,
        "utf8"
      );

    return JSON.parse(
      contents
    );

  } catch (error) {

    if (
      error.code !== "ENOENT"
    ) {

      console.error(
        "Unable to read JSON file:",
        filePath,
        error
      );

    }

    return fallback;

  }

}


async function writeJsonFile(
  filePath,
  data
) {

  await fs.mkdir(
    path.dirname(filePath),
    {
      recursive: true
    }
  );


  await fs.writeFile(
    filePath,
    JSON.stringify(
      data,
      null,
      2
    ),
    "utf8"
  );

}


/*
|--------------------------------------------------------------------------
| Notes
|--------------------------------------------------------------------------
*/

async function readNotes() {

  const notes =
    await readJsonFile(
      getNotesFilePath(),
      {}
    );


  if (
    typeof notes !== "object" ||
    notes === null ||
    Array.isArray(notes)
  ) {

    return {};

  }


  return notes;

}


async function writeNotes(
  notes
) {

  await writeJsonFile(
    getNotesFilePath(),
    notes
  );

}


function isValidDateKey(
  dateKey
) {

  return (
    typeof dateKey === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(
      dateKey
    )
  );

}


function cleanNoteText(
  text
) {

  if (
    typeof text !== "string"
  ) {

    return "";

  }


  return text
    .trim()
    .slice(
      0,
      5000
    );

}


/*
|--------------------------------------------------------------------------
| Settings
|--------------------------------------------------------------------------
*/

function defaultSettings() {

  return {

    scale: 100,

    alwaysOnTop: true,

    position: null

  };

}


async function readSettings() {

  const stored =
    await readJsonFile(
      getSettingsFilePath(),
      {}
    );


  const defaults =
    defaultSettings();


  const storedScale =
    Number(
      stored.scale
    );


  const scale =
    ALLOWED_SCALES.includes(
      storedScale
    )
      ? storedScale
      : defaults.scale;


  let position = null;


  if (
    stored.position &&
    Number.isFinite(
      stored.position.x
    ) &&
    Number.isFinite(
      stored.position.y
    )
  ) {

    position = {

      x:
        Math.round(
          stored.position.x
        ),

      y:
        Math.round(
          stored.position.y
        )

    };

  }


  return {

    scale,

    alwaysOnTop:
      typeof stored.alwaysOnTop
        === "boolean"
        ? stored.alwaysOnTop
        : defaults.alwaysOnTop,

    position

  };

}


async function saveSettings(
  changes
) {

  const current =
    await readSettings();


  const updated = {

    ...current,

    ...changes

  };


  await writeJsonFile(
    getSettingsFilePath(),
    updated
  );


  return updated;

}


/*
|--------------------------------------------------------------------------
| Scaling
|--------------------------------------------------------------------------
*/

function getScaledSize(
  scale
) {

  const factor =
    scale / 100;


  return {

    width:
      Math.round(
        BASE_WIDTH * factor
      ),

    height:
      Math.round(
        BASE_HEIGHT * factor
      )

  };

}


function getSafeBounds(
  currentBounds,
  width,
  height
) {

  const display =
    screen.getDisplayMatching(
      currentBounds
    );


  const workArea =
    display.workArea;


  const safeWidth =
    Math.min(
      width,
      workArea.width
    );


  const safeHeight =
    Math.min(
      height,
      workArea.height
    );


  let x =
    currentBounds.x;


  let y =
    currentBounds.y;


  if (
    x + safeWidth >
    workArea.x + workArea.width
  ) {

    x =
      workArea.x +
      workArea.width -
      safeWidth;

  }


  if (
    y + safeHeight >
    workArea.y + workArea.height
  ) {

    y =
      workArea.y +
      workArea.height -
      safeHeight;

  }


  if (
    x < workArea.x
  ) {

    x =
      workArea.x;

  }


  if (
    y < workArea.y
  ) {

    y =
      workArea.y;

  }


  return {

    x,

    y,

    width:
      safeWidth,

    height:
      safeHeight

  };

}


async function applyScale(
  scale
) {

  scale =
    Number(scale);


  if (
    !ALLOWED_SCALES.includes(
      scale
    )
  ) {

    throw new Error(
      "Unsupported scale."
    );

  }


  if (
    !mainWindow ||
    mainWindow.isDestroyed()
  ) {

    return await saveSettings({
      scale
    });

  }


  const currentBounds =
    mainWindow.getBounds();


  const scaledSize =
    getScaledSize(
      scale
    );


  const safeBounds =
    getSafeBounds(
      currentBounds,
      scaledSize.width,
      scaledSize.height
    );


  isApplyingScale = true;


  mainWindow
    .webContents
    .setZoomFactor(
      scale / 100
    );


  mainWindow.setBounds(
    safeBounds
  );


  setTimeout(
    () => {

      isApplyingScale =
        false;

    },
    300
  );


  const settings =
    await saveSettings({

      scale,

      position: {

        x:
          safeBounds.x,

        y:
          safeBounds.y

      }

    });


  mainWindow
    .webContents
    .send(
      "settings:scaleChanged",
      scale
    );


  return settings;

}


/*
|--------------------------------------------------------------------------
| Show / Hide helpers
|--------------------------------------------------------------------------
*/

function showCalendar() {

  if (
    !mainWindow ||
    mainWindow.isDestroyed()
  ) {

    return;

  }


  mainWindow.show();

  mainWindow.focus();

}


function hideCalendar() {

  if (
    !mainWindow ||
    mainWindow.isDestroyed()
  ) {

    return;

  }


  mainWindow.hide();

}


/*
|--------------------------------------------------------------------------
| Tray
|--------------------------------------------------------------------------
*/

function createTray() {

  if (tray) {
    return;
  }


  const iconPath =
    path.join(
      __dirname,
      "assets",
      "icon.ico"
    );


  tray =
    new Tray(
      iconPath
    );


  tray.setToolTip(
    "ARCWorks Calendar Widget"
  );


  const contextMenu =
    Menu.buildFromTemplate([

      {
        label:
          "Show Calendar",

        click:
          showCalendar
      },

      {
        label:
          "Hide Calendar",

        click:
          hideCalendar
      },

      {
        type:
          "separator"
      },

      {
        label:
          "Quit",

        click: () => {

          isQuitting =
            true;

          app.quit();

        }
      }

    ]);


  tray.setContextMenu(
    contextMenu
  );


  /*
  | Left-click tray icon:
  | show or focus the widget.
  */

  tray.on(
    "click",
    () => {

      if (
        !mainWindow ||
        mainWindow.isDestroyed()
      ) {

        return;

      }


      if (
        mainWindow.isVisible()
      ) {

        mainWindow.focus();

      } else {

        showCalendar();

      }

    }
  );

}


/*
|--------------------------------------------------------------------------
| IPC handlers
|--------------------------------------------------------------------------
*/

function registerHandlers() {

  /*
  |--------------------------------------------------------------------------
  | Notes
  |--------------------------------------------------------------------------
  */

  ipcMain.handle(
    "notes:getAll",
    async () => {

      return await readNotes();

    }
  );


  ipcMain.handle(
    "notes:set",
    async (
      _event,
      dateKey,
      text
    ) => {

      if (
        !isValidDateKey(
          dateKey
        )
      ) {

        throw new Error(
          "Invalid date."
        );

      }


      const cleanedText =
        cleanNoteText(
          text
        );


      const notes =
        await readNotes();


      if (
        cleanedText
      ) {

        notes[dateKey] =
          cleanedText;

      } else {

        delete notes[
          dateKey
        ];

      }


      await writeNotes(
        notes
      );


      return {

        success: true,

        date:
          dateKey,

        text:
          cleanedText

      };

    }
  );


  ipcMain.handle(
    "notes:delete",
    async (
      _event,
      dateKey
    ) => {

      if (
        !isValidDateKey(
          dateKey
        )
      ) {

        throw new Error(
          "Invalid date."
        );

      }


      const notes =
        await readNotes();


      delete notes[
        dateKey
      ];


      await writeNotes(
        notes
      );


      return {

        success: true,

        date:
          dateKey

      };

    }
  );


  /*
  |--------------------------------------------------------------------------
  | Settings
  |--------------------------------------------------------------------------
  */

  ipcMain.handle(
    "settings:get",
    async () => {

      return await readSettings();

    }
  );


  ipcMain.handle(
    "settings:setScale",
    async (
      _event,
      scale
    ) => {

      return await applyScale(
        scale
      );

    }
  );


  ipcMain.handle(
    "settings:setAlwaysOnTop",
    async (
      _event,
      enabled
    ) => {

      enabled =
        Boolean(
          enabled
        );


      if (
        mainWindow &&
        !mainWindow.isDestroyed()
      ) {

        mainWindow
          .setAlwaysOnTop(
            enabled
          );

      }


      return await saveSettings({

        alwaysOnTop:
          enabled

      });

    }
  );

}


/*
|--------------------------------------------------------------------------
| Create window
|--------------------------------------------------------------------------
*/

async function createWindow() {

  const settings =
    await readSettings();


  const size =
    getScaledSize(
      settings.scale
    );


  const options = {

    width:
      size.width,

    height:
      size.height,

    frame:
      false,

    transparent:
      true,

    resizable:
      false,

    /*
    |--------------------------------------------------------------------------
    | Widget behavior
    |--------------------------------------------------------------------------
    |
    | Always hidden from the Windows taskbar.
    |
    */

    skipTaskbar:
      true,

    alwaysOnTop:
      settings.alwaysOnTop,

    backgroundColor:
      "#00000000",

    icon:
      path.join(
        __dirname,
        "assets",
        "icon.ico"
      ),

    webPreferences: {

      preload:
        path.join(
          __dirname,
          "preload.js"
        ),

      contextIsolation:
        true,

      nodeIntegration:
        false,

      zoomFactor:
        settings.scale / 100

    }

  };


  if (
    settings.position
  ) {

    options.x =
      settings.position.x;

    options.y =
      settings.position.y;

  }


  mainWindow =
    new BrowserWindow(
      options
    );


  await mainWindow.loadFile(
    "index.html"
  );


  /*
  |--------------------------------------------------------------------------
  | If something tries to close the widget,
  | hide it instead and keep the process alive.
  |--------------------------------------------------------------------------
  */

  mainWindow.on(
    "close",
    event => {

      if (
        !isQuitting
      ) {

        event.preventDefault();

        mainWindow.hide();

      }

    }
  );


  /*
  |--------------------------------------------------------------------------
  | Emergency scale reset
  |--------------------------------------------------------------------------
  */

  mainWindow
    .webContents
    .on(
      "before-input-event",
      (
        _event,
        input
      ) => {

        if (
          input.control &&
          input.shift &&
          (
            input.code ===
              "Digit0" ||

            input.key ===
              "0" ||

            input.key ===
              ")"
          )
        ) {

          applyScale(
            100
          ).catch(
            error => {

              console.error(
                "Unable to reset scale:",
                error
              );

            }
          );

        }

      }
    );


  /*
  |--------------------------------------------------------------------------
  | Remember window position
  |--------------------------------------------------------------------------
  */

  let positionSaveTimer =
    null;


  mainWindow.on(
    "move",
    () => {

      if (
        isApplyingScale
      ) {

        return;

      }


      clearTimeout(
        positionSaveTimer
      );


      positionSaveTimer =
        setTimeout(
          async () => {

            if (
              !mainWindow ||
              mainWindow.isDestroyed()
            ) {

              return;

            }


            const bounds =
              mainWindow
                .getBounds();


            try {

              await saveSettings({

                position: {

                  x:
                    bounds.x,

                  y:
                    bounds.y

                }

              });

            } catch (error) {

              console.error(
                "Unable to save window position:",
                error
              );

            }

          },
          250
        );

    }
  );


  mainWindow.on(
    "closed",
    () => {

      mainWindow =
        null;

    }
  );

}


/*
|--------------------------------------------------------------------------
| Application lifecycle
|--------------------------------------------------------------------------
*/

app.whenReady().then(
  async () => {

    registerHandlers();


    try {

      await createWindow();

      createTray();

    } catch (error) {

      console.error(
        "Unable to start calendar widget:",
        error
      );

    }


    app.on(
      "activate",
      () => {

        showCalendar();

      }
    );

  }
);


/*
|--------------------------------------------------------------------------
| Keep running when no window is visible.
|--------------------------------------------------------------------------
|
| Do NOT call app.quit() here.
|
| The tray's Quit command handles actual termination.
|
*/

app.on(
  "window-all-closed",
  () => {

    /*
    | Intentionally empty.
    |
    | Electron stays alive in the tray.
    */

  }
);