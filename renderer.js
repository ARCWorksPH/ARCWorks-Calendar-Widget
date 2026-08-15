const calendarGrid =
  document.getElementById(
    "calendarGrid"
  );


const prevMonthButton =
  document.getElementById(
    "prevMonth"
  );

const nextMonthButton =
  document.getElementById(
    "nextMonth"
  );


const monthButton =
  document.getElementById(
    "monthButton"
  );

const yearButton =
  document.getElementById(
    "yearButton"
  );


const monthPicker =
  document.getElementById(
    "monthPicker"
  );


const yearPicker =
  document.getElementById(
    "yearPicker"
  );

const yearGrid =
  document.getElementById(
    "yearGrid"
  );

const yearRangeLabel =
  document.getElementById(
    "yearRangeLabel"
  );


const previousYearRangeButton =
  document.getElementById(
    "previousYearRange"
  );

const nextYearRangeButton =
  document.getElementById(
    "nextYearRange"
  );


const todayButton =
  document.getElementById(
    "todayButton"
  );


/*
|--------------------------------------------------------------------------
| Settings
|--------------------------------------------------------------------------
*/

const settingsButton =
  document.getElementById(
    "settingsButton"
  );


const settingsPanel =
  document.getElementById(
    "settingsPanel"
  );


const scaleOptions =
  document.querySelectorAll(
    "[data-scale]"
  );


const alwaysOnTopToggle =
  document.getElementById(
    "alwaysOnTopToggle"
  );


/*
|--------------------------------------------------------------------------
| Note editor
|--------------------------------------------------------------------------
*/

const noteOverlay =
  document.getElementById(
    "noteOverlay"
  );


const noteEditor =
  document.getElementById(
    "noteEditor"
  );


const noteDateTitle =
  document.getElementById(
    "noteDateTitle"
  );


const noteText =
  document.getElementById(
    "noteText"
  );


const closeNoteButton =
  document.getElementById(
    "closeNoteButton"
  );


const saveNoteButton =
  document.getElementById(
    "saveNoteButton"
  );


const deleteNoteButton =
  document.getElementById(
    "deleteNoteButton"
  );


/*
|--------------------------------------------------------------------------
| Constants / state
|--------------------------------------------------------------------------
*/

const MONTH_NAMES = [

  "January",
  "February",
  "March",
  "April",
  "May",
  "June",

  "July",
  "August",
  "September",
  "October",
  "November",
  "December"

];


let viewDate =
  new Date();


let yearPickerStart =
  Math.floor(
    viewDate.getFullYear() / 12
  ) * 12;


let notesCache = {};

let selectedNoteDate =
  null;


let widgetSettings = {

  scale: 100,

  alwaysOnTop: true

};


/*
|--------------------------------------------------------------------------
| Date helpers
|--------------------------------------------------------------------------
*/

function isSameDate(
  dateA,
  dateB
) {

  return (
    dateA.getFullYear() ===
      dateB.getFullYear()

    &&

    dateA.getMonth() ===
      dateB.getMonth()

    &&

    dateA.getDate() ===
      dateB.getDate()
  );

}


function formatDateKey(
  date
) {

  const year =
    date.getFullYear();


  const month =
    String(
      date.getMonth() + 1
    ).padStart(
      2,
      "0"
    );


  const day =
    String(
      date.getDate()
    ).padStart(
      2,
      "0"
    );


  return (
    `${year}-${month}-${day}`
  );

}


function parseDateKey(
  dateKey
) {

  const [
    year,
    month,
    day
  ] =
    dateKey
      .split("-")
      .map(Number);


  return new Date(
    year,
    month - 1,
    day
  );

}


function formatFriendlyDate(
  dateKey
) {

  const date =
    parseDateKey(
      dateKey
    );


  return new Intl.DateTimeFormat(
    "en-US",
    {

      weekday: "long",

      month: "long",

      day: "numeric",

      year: "numeric"

    }
  ).format(date);

}


/*
|--------------------------------------------------------------------------
| Notes
|--------------------------------------------------------------------------
*/

async function loadNotes() {

  try {

    notesCache =
      await window
        .notesAPI
        .getAll();

  } catch (error) {

    console.error(
      "Unable to load notes:",
      error
    );


    notesCache = {};

  }

}


function hasNote(
  dateKey
) {

  return (
    typeof notesCache[dateKey]
      === "string"

    &&

    notesCache[dateKey]
      .trim()
      .length > 0
  );

}


function openNoteEditor(
  dateKey
) {

  selectedNoteDate =
    dateKey;


  noteDateTitle.textContent =
    formatFriendlyDate(
      dateKey
    );


  noteText.value =
    notesCache[dateKey]
    ?? "";


  deleteNoteButton
    .classList
    .toggle(
      "hidden",
      !hasNote(
        dateKey
      )
    );


  noteOverlay
    .classList
    .remove(
      "hidden"
    );


  setTimeout(
    () => {

      noteText.focus();


      noteText.setSelectionRange(
        noteText.value.length,
        noteText.value.length
      );

    },
    0
  );

}


function closeNoteEditor() {

  selectedNoteDate =
    null;


  noteOverlay
    .classList
    .add(
      "hidden"
    );

}


async function saveSelectedNote() {

  if (
    !selectedNoteDate
  ) {

    return;

  }


  const dateKey =
    selectedNoteDate;


  const text =
    noteText.value.trim();


  try {

    await window
      .notesAPI
      .set(
        dateKey,
        text
      );


    if (text) {

      notesCache[dateKey] =
        text;

    } else {

      delete notesCache[
        dateKey
      ];

    }


    closeNoteEditor();

    renderCalendar();


  } catch (error) {

    console.error(
      "Unable to save note:",
      error
    );

  }

}


async function deleteSelectedNote() {

  if (
    !selectedNoteDate
  ) {

    return;

  }


  const dateKey =
    selectedNoteDate;


  try {

    await window
      .notesAPI
      .delete(
        dateKey
      );


    delete notesCache[
      dateKey
    ];


    closeNoteEditor();

    renderCalendar();


  } catch (error) {

    console.error(
      "Unable to delete note:",
      error
    );

  }

}


/*
|--------------------------------------------------------------------------
| Calendar rendering
|--------------------------------------------------------------------------
*/

function renderCalendar() {

  calendarGrid.innerHTML =
    "";


  const year =
    viewDate.getFullYear();


  const month =
    viewDate.getMonth();


  const today =
    new Date();


  monthButton.textContent =
    MONTH_NAMES[
      month
    ];


  yearButton.textContent =
    year;


  const firstDay =
    new Date(
      year,
      month,
      1
    );


  const startingWeekday =
    firstDay.getDay();


  const gridStartDate =
    new Date(
      year,
      month,
      1 - startingWeekday
    );


  for (
    let index = 0;
    index < 42;
    index++
  ) {

    const cellDate =
      new Date(
        gridStartDate.getFullYear(),
        gridStartDate.getMonth(),
        gridStartDate.getDate()
          + index
      );


    const dateKey =
      formatDateKey(
        cellDate
      );


    const cell =
      document.createElement(
        "button"
      );


    cell.classList.add(
      "calendar-cell"
    );


    cell.textContent =
      cellDate.getDate();


    cell.dataset.date =
      dateKey;


    if (
      cellDate.getMonth() !==
      month
    ) {

      cell.classList.add(
        "outside-month"
      );

    }


    const weekday =
      cellDate.getDay();


    if (
      weekday === 0 ||
      weekday === 6
    ) {

      cell.classList.add(
        "weekend"
      );

    }


    if (
      hasNote(
        dateKey
      )
    ) {

      cell.classList.add(
        "has-note"
      );


      cell.title =
        "This date has a note";

    }


    if (
      isSameDate(
        cellDate,
        today
      )
    ) {

      cell.classList.add(
        "today"
      );


      cell.setAttribute(
        "aria-current",
        "date"
      );

    }


    cell.addEventListener(
      "click",
      () => {

        closePickers();

        closeSettingsPanel();


        openNoteEditor(
          dateKey
        );

      }
    );


    calendarGrid.appendChild(
      cell
    );

  }

}


/*
|--------------------------------------------------------------------------
| Navigation
|--------------------------------------------------------------------------
*/

prevMonthButton
  .addEventListener(
    "click",
    () => {

      viewDate =
        new Date(
          viewDate.getFullYear(),
          viewDate.getMonth() - 1,
          1
        );


      closePickers();

      closeSettingsPanel();

      renderCalendar();

    }
  );


nextMonthButton
  .addEventListener(
    "click",
    () => {

      viewDate =
        new Date(
          viewDate.getFullYear(),
          viewDate.getMonth() + 1,
          1
        );


      closePickers();

      closeSettingsPanel();

      renderCalendar();

    }
  );


todayButton
  .addEventListener(
    "click",
    () => {

      viewDate =
        new Date();


      yearPickerStart =
        Math.floor(
          viewDate.getFullYear()
          / 12
        ) * 12;


      closePickers();

      closeSettingsPanel();

      renderCalendar();

    }
  );


/*
|--------------------------------------------------------------------------
| Month picker
|--------------------------------------------------------------------------
*/

function buildMonthPicker() {

  monthPicker.innerHTML =
    "";


  MONTH_NAMES.forEach(
    (
      monthName,
      monthIndex
    ) => {

      const button =
        document.createElement(
          "button"
        );


      button.classList.add(
        "picker-option"
      );


      button.textContent =
        monthName.slice(
          0,
          3
        );


      if (
        monthIndex ===
        viewDate.getMonth()
      ) {

        button.classList.add(
          "selected"
        );

      }


      button.addEventListener(
        "click",
        () => {

          viewDate =
            new Date(
              viewDate.getFullYear(),
              monthIndex,
              1
            );


          closePickers();

          renderCalendar();

        }
      );


      monthPicker.appendChild(
        button
      );

    }
  );

}


monthButton
  .addEventListener(
    "click",
    event => {

      event.stopPropagation();


      const willOpen =
        monthPicker
          .classList
          .contains(
            "hidden"
          );


      closePickers();

      closeSettingsPanel();


      if (
        willOpen
      ) {

        buildMonthPicker();


        monthPicker
          .classList
          .remove(
            "hidden"
          );

      }

    }
  );


/*
|--------------------------------------------------------------------------
| Year picker
|--------------------------------------------------------------------------
*/

function buildYearPicker() {

  yearGrid.innerHTML =
    "";


  const endYear =
    yearPickerStart + 11;


  yearRangeLabel.textContent =
    `${yearPickerStart} — ${endYear}`;


  for (
    let year = yearPickerStart;
    year <= endYear;
    year++
  ) {

    const button =
      document.createElement(
        "button"
      );


    button.classList.add(
      "picker-option",
      "year-option"
    );


    button.textContent =
      year;


    if (
      year ===
      viewDate.getFullYear()
    ) {

      button.classList.add(
        "selected"
      );

    }


    button.addEventListener(
      "click",
      () => {

        viewDate =
          new Date(
            year,
            viewDate.getMonth(),
            1
          );


        closePickers();

        renderCalendar();

      }
    );


    yearGrid.appendChild(
      button
    );

  }

}


yearButton
  .addEventListener(
    "click",
    event => {

      event.stopPropagation();


      const willOpen =
        yearPicker
          .classList
          .contains(
            "hidden"
          );


      closePickers();

      closeSettingsPanel();


      if (
        willOpen
      ) {

        yearPickerStart =
          Math.floor(
            viewDate.getFullYear()
            / 12
          ) * 12;


        buildYearPicker();


        yearPicker
          .classList
          .remove(
            "hidden"
          );

      }

    }
  );


previousYearRangeButton
  .addEventListener(
    "click",
    event => {

      event.stopPropagation();

      yearPickerStart -=
        12;

      buildYearPicker();

    }
  );


nextYearRangeButton
  .addEventListener(
    "click",
    event => {

      event.stopPropagation();

      yearPickerStart +=
        12;

      buildYearPicker();

    }
  );


function closePickers() {

  monthPicker
    .classList
    .add(
      "hidden"
    );


  yearPicker
    .classList
    .add(
      "hidden"
    );

}


monthPicker
  .addEventListener(
    "click",
    event => {

      event.stopPropagation();

    }
  );


yearPicker
  .addEventListener(
    "click",
    event => {

      event.stopPropagation();

    }
  );


/*
|--------------------------------------------------------------------------
| Settings
|--------------------------------------------------------------------------
*/

function updateSettingsUI() {

  scaleOptions.forEach(
    button => {

      const buttonScale =
        Number(
          button.dataset.scale
        );


      button.classList.toggle(
        "selected",
        buttonScale ===
          widgetSettings.scale
      );

    }
  );


  alwaysOnTopToggle.checked =
    widgetSettings
      .alwaysOnTop;

}


async function loadSettings() {

  try {

    widgetSettings =
      await window
        .settingsAPI
        .get();


    updateSettingsUI();


  } catch (error) {

    console.error(
      "Unable to load settings:",
      error
    );

  }

}


function closeSettingsPanel() {

  settingsPanel
    .classList
    .add(
      "hidden"
    );

}


settingsButton
  .addEventListener(
    "click",
    event => {

      event.stopPropagation();


      closePickers();


      settingsPanel
        .classList
        .toggle(
          "hidden"
        );

    }
  );


settingsPanel
  .addEventListener(
    "click",
    event => {

      event.stopPropagation();

    }
  );


scaleOptions.forEach(
  button => {

    button.addEventListener(
      "click",
      async () => {

        const scale =
          Number(
            button.dataset.scale
          );


        try {

          widgetSettings =
            await window
              .settingsAPI
              .setScale(
                scale
              );


          updateSettingsUI();


          closeSettingsPanel();


        } catch (error) {

          console.error(
            "Unable to change widget size:",
            error
          );

        }

      }
    );

  }
);


alwaysOnTopToggle
  .addEventListener(
    "change",
    async () => {

      try {

        widgetSettings =
          await window
            .settingsAPI
            .setAlwaysOnTop(
              alwaysOnTopToggle
                .checked
            );


        updateSettingsUI();


      } catch (error) {

        console.error(
          "Unable to update always-on-top:",
          error
        );

      }

    }
  );


window
  .settingsAPI
  .onScaleChanged(
    scale => {

      widgetSettings.scale =
        Number(
          scale
        );


      updateSettingsUI();

    }
  );


/*
|--------------------------------------------------------------------------
| Note controls
|--------------------------------------------------------------------------
*/

saveNoteButton
  .addEventListener(
    "click",
    saveSelectedNote
  );


deleteNoteButton
  .addEventListener(
    "click",
    deleteSelectedNote
  );


closeNoteButton
  .addEventListener(
    "click",
    closeNoteEditor
  );


noteOverlay
  .addEventListener(
    "click",
    event => {

      if (
        event.target ===
        noteOverlay
      ) {

        closeNoteEditor();

      }

    }
  );


noteEditor
  .addEventListener(
    "click",
    event => {

      event.stopPropagation();

    }
  );


/*
|--------------------------------------------------------------------------
| Global behavior
|--------------------------------------------------------------------------
*/

document.addEventListener(
  "click",
  () => {

    closePickers();

    closeSettingsPanel();

  }
);


document.addEventListener(
  "keydown",
  event => {

    if (
      event.key ===
      "Escape"
    ) {

      if (
        !noteOverlay
          .classList
          .contains(
            "hidden"
          )
      ) {

        closeNoteEditor();

      } else {

        closePickers();

        closeSettingsPanel();

      }

    }


    if (
      event.ctrlKey &&
      event.key
        .toLowerCase()
        === "s" &&
      !noteOverlay
        .classList
        .contains(
          "hidden"
        )
    ) {

      event.preventDefault();

      saveSelectedNote();

    }

  }
);


/*
|--------------------------------------------------------------------------
| Initialize
|--------------------------------------------------------------------------
*/

async function initialize() {

  await Promise.all([

    loadNotes(),

    loadSettings()

  ]);


  renderCalendar();

}


initialize();