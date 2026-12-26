const darkMode = document.querySelector(".dark-mode");
const lightMode = document.querySelector(".light-mode");
const time = document.querySelector(".time");
const player1 = document.querySelector(".player-0");
const player2 = document.querySelector(".player-1");
let currentPlayer = 0;

const switchPlayer = function () {
  player1.classList.toggle("player--active");
  player2.classList.toggle("player--active");
};

function setLightMode(isLight) {
  document.body.classList.toggle("light-mode-body", isLight);
  document.querySelector("body").style.backgroundColor = isLight
    ? "#aab894"
    : "#08070c";
  lightMode.classList.toggle("active", isLight);
  darkMode.classList.toggle("active", !isLight);
}

darkMode.addEventListener("click", function () {
  setLightMode(false);
});
lightMode.addEventListener("click", function () {
  setLightMode(true);
});
