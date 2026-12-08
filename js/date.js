const dateInputs = document.querySelectorAll(".modal_add__date-input");

dateInputs.forEach((dateInput) => {
  dateInput.addEventListener("click", () => {
    dateInput.showPicker();
  });
});
