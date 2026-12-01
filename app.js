const unscrambledText = document.getElementById("unscrambledText");
const userInput = document.getElementById("userInput");
const result = document.getElementById("result");
const submitBtn = document.getElementById("submitBtn");
const nextBtn = document.getElementById("nextBtn");
const gameResult = document.getElementById("game-result");
const gameCorrections = document.getElementById("game-corrections");
const resetBtns = document.getElementById("reset-btns");
const startGame = document.getElementById("startGame");

let scrambledWords = ["roctdo", "eefvr", "amliaar", "cntecnhiia", "lplpooil"];
let unscrambledWords = ["doctor", "fever", "malaria", "technician", "lollipop"];
let isLoading = false;
const apiKey = "apv_23e5bbc8-49f0-481a-987e-14eaf7fbeeb7";
const apiUrl = "https://api.apiverve.com/v1/wordscramble";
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
    isLoading = false;
    const puzzles = data.puzzles;
    console.log(puzzles);
    scrambledWords = puzzles.map((puzzle) => puzzle.scrambled);
    unscrambledWords = puzzles.map((puzzle) => puzzle.answer);
  } catch (err) {
    console.error(err);
    isLoading = false;
  }
  // if (data) {
  //   function resetIndices() {
  //     let remainingGeneratedWords = [];
  //     let count = null; // at the moment nothing is stored
  //     remainingGeneratedWords = data.puzzles.map(
  //       (currentElement, index) => index
  //     );
  //     console.log(remainingGeneratedWords);
  //   }
  // }
};
let remainingIndices = [];
const gameAssessment = {
  correct: [],
  wrong: { wrongWords: [], correctWords: [] },
};

// HANDLES START GAME
startGame.addEventListener("click", () => {
  const puzzles = fetchWords("easy");
  pickNextWord();
});

// function resetIndices() {
//   remainingIndices = generatedWords.map((currentElement, index) => index); //this returns the postion of each array in scrambledwords and stores in a seperate array
//   console.log(remainingIndices);
// }

function pickNextWord() {
  if (remainingIndices.length === 0) {
    endGame();
    nextBtn.disabled = true;
    submitBtn.addEventListener("input", offSubmitTrigger);
    return; // this stops the game once all question have been picked
  }
  const randomPos = Math.floor(Math.random() * remainingIndices.length); // this pick a random num based on the length of remainingIndices
  // console.log(randomPos);
  count = remainingIndices[randomPos]; // this produce the same value as the randomPos since the value stored in the remainingIndices is the same as the position index[0,1,2,3,4]
  // console.log(count);
  remainingIndices.splice(randomPos, 1); // remove so it can't repeat(stating where it will start and how many element it removing from the array)
  // console.log(remainingIndices);

  unscrambledText.textContent = isLoading
    ? "Loading...."
    : `Unscramble the word: ${scrambledWords[count]}`;
  userInput.value = "";
  result.textContent = "";
}

function endGame() {
  unscrambledText.textContent = "";
  result.textContent = "";

  //Display total score
  gameResult.innerHTML = `Your total score : ${gameAssessment.correct.length}/${unscrambledWords.length}`;

  if (gameAssessment.correct.length !== unscrambledWords.length) {
    const displayWrongWords = document.createElement("p");
    displayWrongWords.style.fontWeight = "bold";
    displayWrongWords.textContent = "Misspelled words";
    gameResult.appendChild(displayWrongWords);
  }

  for (
    let element = 0;
    element < gameAssessment.wrong.wrongWords.length;
    element++
  ) {
    const eachLine = document.createElement("p");
    eachLine.textContent = `${gameAssessment.wrong.wrongWords[element]} = ${gameAssessment.wrong.correctWords[element]}`;
    gameCorrections.appendChild(eachLine);
  }
  // gameAssessment.wrong.wrongWords.forEach((element) => {
  //   const eachLine = document.createElement("p");
  //   eachLine.textContent = element;
  //   gameCorrections.appendChild(eachLine);
  // });

  const playAgain = document.createElement("button");
  const cancel = document.createElement("button");
  playAgain.className = "playAgain-btn";
  cancel.className = "cancel-btn"; // why will classList.add() not work
  playAgain.textContent = `playAgain`;
  cancel.textContent = `Quit`;
  resetBtns.append(playAgain, cancel);

  function handleResetClick(e) {
    if (e.target.matches(".playAgain-btn")) {
      resetIndices();
      pickNextWord();
      nextBtn.disabled = false;
      gameResult.textContent = "";
      gameCorrections.textContent = "";
      resetBtns.innerHTML = "";
      gameAssessment.correct = [];
      gameAssessment.wrong.wrongWords = [];
      gameAssessment.wrong.correctWords = [];
      // playAgain.addEventListener("input", submitTrigger); //this tiggers the submit button to be disabled when nothing is inputed
    } else {
      submitBtn.disabled = true;
      nextBtn.disabled = true;
      unscrambledText.textContent = "Thanks for playing!";
      playAgain.disabled = true;
      cancel.disabled = true;
      submitBtn.addEventListener("input", offSubmitTrigger);
    }
  }
  resetBtns.addEventListener("click", handleResetClick);
}

resetIndices();
pickNextWord(); // start the game
function offSubmitTrigger() {
  if (userInput.value.length > 0) {
    submitBtn.disabled = true;
  } else {
    submitBtn.disabled = true;
  }
}
function onSubmitTrigger() {
  if (userInput.value.length > 0) {
    submitBtn.disabled = false;
  } else {
    submitBtn.disabled = true;
  }
}
onSubmitTrigger();
userInput.addEventListener("input", onSubmitTrigger); //why add an e in this specific logic and when calling it parenthesis are not added
//submit logic
submitBtn.addEventListener("click", () => {
  if (userInput.value.trim().toLowerCase() === unscrambledWords[count]) {
    result.textContent = "✔️ correct";
  } else {
    result.textContent = "❌ wrong";
  }
});
//Next button logic
nextBtn.addEventListener("click", () => {
  if (result.textContent === "✔️ correct") {
    gameAssessment.correct.splice(0, 0, unscrambledWords[count]);
    console.log(gameAssessment.correct);
    console.log(result.textContent);
  } else if (result.textContent === "❌ wrong") {
    console.log(result.textContent);
    gameAssessment.wrong.wrongWords.splice(0, 0, scrambledWords[count]);
    console.log(gameAssessment.wrong.wrongWords);
    gameAssessment.wrong.correctWords.splice(0, 0, unscrambledWords[count]);
    console.log(gameAssessment.wrong.correctWords);
  } else {
    gameAssessment.wrong.correctWords.splice(0, 0, unscrambledWords[count]);
    console.log(gameAssessment.wrong.correctWords);
    gameAssessment.wrong.wrongWords.splice(0, 0, scrambledWords[count]);
    console.log(gameAssessment.wrong.wrongWords);
  }
  pickNextWord();
});
