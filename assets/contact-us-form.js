document.addEventListener("DOMContentLoaded", function () {
  const openModalButton = document.getElementById("openModal");
  if (openModalButton) {
    initializeModalEvents();
  }
});

function initializeModalEvents() {
  const modal = document.getElementById("myModal");
  /* const agent = document.getElementById("speakAgent"); */
  const hidden = document.getElementById("hubspotFormContainer");
  const btn = document.getElementById("openModal");
  const btnForm = document.getElementById("openForm");
  const span = document.getElementsByClassName("close")[0];

  /* agent.onclick = (event) => {
    event.preventDefault();
    window.location.href = "tel:18883010737";
  }; */

  /* agent.addEventListener("click", (event) => {
    event.preventDefault();
    let phoneNumber = agent.getAttribute("data-phone-number");
    window.location.href = `tel:${phoneNumber}`;
  }); */

  btn.onclick = function (event) {
    event.preventDefault();
    modal.style.display = "block";
  };

  btnForm.onclick = (event) => {
    event.preventDefault();
    hidden.style.display = "flex";
  };

  span.onclick = function (event) {
    event.preventDefault();
    modal.style.display = "none";
  };

  window.onclick = function (event) {
    if (event.target == modal) {
      event.preventDefault();
      modal.style.display = "none";
    }
  };
}
