document.addEventListener("DOMContentLoaded", function () {
  var countdown = document.getElementById("countdownTimer");
  var countToDate = new Date("September 8, 2024 00:00:00").getTime();

  var x = setInterval(function () {
    var now = new Date().getTime();
    var distance = countToDate - now;

    var days = Math.floor(distance / (1000 * 60 * 60 * 24));
    var hours = Math.floor(
      (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
    );
    var minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    var seconds = Math.floor((distance % (1000 * 60)) / 1000);

    countdown.innerHTML =
      days +
      " days " +
      hours +
      " hours " +
      minutes +
      " minutes " +
      seconds +
      " seconds ";

    if (distance < 0) {
      clearInterval(x);
      countdown.innerHTML = "EXPIRED";
    }
  }, 1000);
});
