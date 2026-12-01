//  SELECTORS

const unscrambledText = document.getElementById("unscrambledText");
const userInput = document.getElementById("userInput");
const result = document.getElementById("result");
const submitBtn = document.getElementById("submitBtn");
const nextBtn = document.getElementById("nextBtn");
const gameResult = document.getElementById("game-result");
const gameCorrections = document.getElementById("game-corrections");
const resetBtns = document.getElementById("reset-btns");
const startGame = document.getElementById("startGame");

// VARIABLE DECLARATIONS
let scrambledWords = ["roctdo", "eefvr", "amliaar", "cntecnhiia", "lplpooil"];
let unscrambledWords = ["doctor", "fever", "malaria", "technician", "lollipop"];
let isLoading = false;
const apiKey = "apv_23e5bbc8-49f0-481a-987e-14eaf7fbeeb7";
const apiUrl = "https://api.apiverve.com/v1/wordscramble";
let remainingIndices = [];
const gameAssessment = {
  correct: 0,
  failed: [],
};
let puzzles;
let currentPuzzle;
let index;
toggleDisabled(nextBtn);
toggleDisabled(submitBtn);

// FUNCTIONS
const fetchWords = async (difficulty) => {
  const requestPayload = difficulty
    ? `${apiUrl}?difficulty=${difficulty}`
    : apiUrl;
  isLoading = true;
  try {
    const res = await fetch(requestPayload, {
      headers: { "x-api-key": apiKey },
    });
    // 1. Check res.ok FIRST
    if (!res.ok) {
      throw new Error(`Failed to fetch puzzles: ${res.status}`);
    }

    // 2. Parse JSON only after confirming the response succeeded
    const { data } = await res.json();
    if (res.ok) {
      isLoading = false;
      puzzles = data.puzzles;
      remainingIndices = puzzles.map((_, index) => index);
      console.log(puzzles);
      pickNextWord();
    }
  } catch (err) {
    console.error(err.message);
    isLoading = false;
  }
};

// HANDLES START GAME
startGame.addEventListener("click", () => {
  fetchWords("medium");
  if (!isLoading) {
    console.log(puzzles);
    console.log(currentPuzzle);
  } else {
    toggleDisabled(startGame);
    toggleDisabled(submitBtn);
    gameCorrections.innerHTML = "";
    gameResult.innerHTML = "";
    console.log("loading...");
  }
});

function pickNextWord() {
  if (remainingIndices.length === 0) {
    endGame();
    return; // this stops the game once all question have been picked
  }
  const randomPos = Math.floor(Math.random() * remainingIndices.length); // this pick a random num based on the length of remainingIndices
  // console.log(randomPos);
  index = remainingIndices[randomPos]; // this produce the same value as the randomPos since the value stored in the remainingIndices is the same as the position index[0,1,2,3,4]
  // console.log(index);
  remainingIndices.splice(randomPos, 1); // remove so it can't repeat(stating where it will start and how many element it removing from the array)

  currentPuzzle = puzzles[index].scrambled;
  currentAnswer = resetTextContent();
  renderPuzzle(currentPuzzle);
}

function endGame() {
  resetTextContent();
  toggleDisabled(submitBtn);
  //Display total score
  gameResult.innerHTML = `Your total score : ${gameAssessment.correct}/${puzzles.length}`;

  if (gameAssessment.failed.length) {
    renderCorrections();
  }

  const playAgain = document.createElement("button");
  const cancel = document.createElement("button");
  playAgain.className = "playAgain-btn";
  cancel.className = "cancel-btn"; // why will classList.add() not work
  playAgain.textContent = `play again`;
  cancel.textContent = `Quit`;
  resetBtns.append(playAgain, cancel);

  //RESET LOGIC
  function handleResetClick(e) {
    if (e.target.matches(".playAgain-btn")) {
      fetchWords("easy");
      pickNextWord();
      resetTextContent();
      //   nextBtn.disabled = false;
      gameResult.textContent = "";
      gameCorrections.textContent = "";
      resetBtns.innerHTML = "";
      gameAssessment.correct = 0;
      gameAssessment.failed = [];
    } else {
      toggleDisabled(startGame);
      submitBtn.disabled = true;
      nextBtn.disabled = true;
      unscrambledText.textContent = "Thanks for playing!";
      playAgain.disabled = true;
      cancel.disabled = true;
    }
  }
  resetBtns.addEventListener("click", handleResetClick);
}

//   UTILS
function toggleDisabled(btn) {
  btn.disabled = btn.disabled === true ? false : true;
}

function resetTextContent() {
  userInput.value = "";
  result.textContent = "";
}

function renderPuzzle(puzzle) {
  unscrambledText.textContent = isLoading
    ? "Loading...."
    : `Unscramble the word: ${puzzle}`;
}

//SUBMIT LOGIC
submitBtn.addEventListener("click", () => {
  nextBtn.disabled = false;
  const isCorrect =
    userInput.value.trim().toLowerCase() ===
    puzzles[index].answer.toLowerCase();
  if (isCorrect) {
    result.textContent = "✔️ correct";
    gameAssessment.correct++;
  } else {
    result.textContent = "❌ wrong";
    gameAssessment.failed.push(puzzles[index]);
  }
});

//NEXT BUTTON LOGIC
nextBtn.addEventListener("click", () => {
  nextBtn.disabled = true;
  pickNextWord();
});
let eachLine;

function renderCorrections() {
  const correctionHeader = document.createElement("p");
  correctionHeader.style.fontWeight = "bold";
  correctionHeader.textContent = "Misspelled words";
  gameResult.appendChild(correctionHeader);

  gameAssessment.failed.forEach((item) => {
    eachLine = document.createElement("p");
    eachLine.textContent = `${item.scrambled} = ${item.answer}`;
    gameCorrections.appendChild(eachLine);
  });
  console.log(gameAssessment.failed);
  console.log("gameAssessment.failed");
}
