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
const gameLevel = document.getElementById("game-level");
const languagePreference = document.getElementById("language");

// VARIABLE DECLARATIONS
// let scrambledWords = ["roctdo", "eefvr", "amliaar", "cntecnhiia", "lplpooil"];
let isLoading = false;
let count = 1;
let language = "en";
let hasStartGame = false;
let remainingIndices = [];
const gameAssessment = {
  correct: 0,
  correction: [],
};
let scrambledWords = [];
let unscrambledWords = [];
let currentPuzzle;
let index;
nextBtn.disabled = true;
submitBtn.disabled = true;

// FUNCTIONS
const fetchWords = async () => {
  isLoading = true;
  try {
    //fetch radom url & fetch dictionary url
    const randomDataRes = await fetch(randomFetchUrl());
    // const [randomDataRes, dicDataRes] = await Promise.all([
    //   fetch(randomFetchUrl()),
    //   fetch(dicFetchUrl()),
    // ]);

    // 1. Check res.ok FIRST
    if (!randomDataRes.ok) {
      throw new Error(`Failed to fetch puzzles: ${randomDataRes.status}`);
    }

    // 2. Parse JSON only after confirming the response succeeded
    const randomData = await randomDataRes.json();
    // const [randomData, dicData] = await Promise.all([
    //   randomDataRes.json(),
    //   dicDataRes.json(),
    // ]);
    if (randomDataRes.ok) {
      isLoading = false;
      console.log(randomData);
      // console.log(dicData.source.url);
      unscrambledWords = [...randomData];
      randomData.forEach((word) => {
        scrambledWords.push(scrambleWord(word));
      });
      remainingIndices = scrambledWords.map((_, index) => index);

      const results = await Promise.allSettled(
        unscrambledWords.map((word) =>
          fetch(dicFetchUrl(word)).then((res) => {
            if (!res.ok) throw new Error(`No definition for "${word}"`);
            return res.json();
          })
        )
      );
      // console.log(typeof results, results)
      definitions = results.map((r) =>
        r.status === "fulfilled" ? r.value : null
      );
      console.log(definitions);
      pickNextWord();
    }
  } catch (err) {
    console.error(err.message);
    isLoading = false;
  }
};

// GAME LEVEL LOGIC
gameLevel.addEventListener("change", (e) => {
  randomFetchUrl();
  if (e.target.selectedOptions[0] === gameLevel.options[1]) {
    return (count = 1);
  } else if (e.target.selectedOptions[0] === gameLevel.options[2]) {
    return (count = 3);
  } else {
    return (count = 5);
  }
});

// LANGUAGE-PREFERENCE LOGIC
languagePreference.addEventListener("change", (e) => {
  randomFetchUrl();
  switch (e.target.value) {
    case "en":
      language;
      console.log(language);
      break;
    case "es":
      language = "es";
      console.log(language, "spanish");
      break;
    case "it":
      language = "it";
      console.log(language, "italian");
      break;
    case "de":
      language = "de";
      console.log(language, "german");
      break;
    case "fr":
      language = "fr";
      console.log(language, "french");
      break;
    case "zh":
      language = "zh";
      console.log(language, "chinese");
      break;
    case "pt-br":
      language = "pt-br";
      console.log(language, "portuguese");
      break;
    case "ro":
      language = "ro";
      console.log(language, "romanian");
      break;
    default:
      language = "tr";
      console.log(language, "turkish");
  }
});

// HANDLES START GAME
startGame.addEventListener("click", () => {
  hasStartGame = true;
  startGame.disabled = true;
  gameResult.textContent = "";
  gameCorrections.textContent = "";
  resetBtns.innerHTML = "";
  scrambledWords = [];
  gameAssessment.correction = [];
  gameAssessment.correct = 0;
  startGame.textContent === "Restart Game"
    ? (startGame.textContent = "Start Game")
    : "";

  fetchWords();
  if (!isLoading) {
    // console.log(puzzles);
  } else {
    renderPuzzle(unscrambledWords);
  }
});

// FETCH RANDOM URL API
function randomFetchUrl() {
  const randomApiUrl = ` https://random-word-api.herokuapp.com/word?number=5&diff=${count}&lang=${language}`;
  return randomApiUrl;
}
// randomFetchUrl();

//  FETCH DICTIONARY URL API
function dicFetchUrl(word) {
  const dicApiUrl = `https://freedictionaryapi.com/api/v1/entries/${language}/${word}`;
  return dicApiUrl;
}

// RANDOM WORD LOGIC
function scrambleWord(word) {
  const wordArr = [...word];
  for (let i = wordArr.length - 1; i > 0; i--) {
    const random = Math.floor(Math.random() * (i + 1));
    [wordArr[i], wordArr[random]] = [wordArr[random], wordArr[i]];
  }
  console.log(wordArr.join(""));
  return wordArr.join("");
}

// PICK NEXT WORD LOGIC
function pickNextWord() {
  if (remainingIndices.length === 0) {
    endGame();
    return; // this stops the game once all question have been picked
  }
  const randomPos = Math.floor(Math.random() * remainingIndices.length); // this pick a random num based on the length of remainingIndices
  // console.log(randomPos);
  index = remainingIndices[randomPos]; // this produce the same value as the randomPos since the value stored in the remainingIndices is the same as the position index[0,1,2,3,4]
  remainingIndices.splice(randomPos, 1); // remove so it can't repeat(stating where it will start and how many element it removing from the array)
  currentPuzzle = scrambledWords[index];
  currentAnswer = resetTextContent();
  renderPuzzle(currentPuzzle);
}

function endGame() {
  // resetTextContent();
  submitBtn.disabled = true;

  //Display total score
  gameResult.innerHTML = `Your total score : ${gameAssessment.correct}/${scrambledWords.length}`;

  if (gameAssessment.correction.length) {
    renderCorrections();
  }

  const playAgain = document.createElement("button");
  const cancel = document.createElement("button");
  playAgain.className = "playAgain-btn";
  cancel.className = "cancel-btn"; // why will classList.add() not work
  playAgain.textContent = `play again`;
  cancel.textContent = `Quit`;
  resetBtns.append(playAgain, cancel);

  //PLAY AGAIN LOGIC
  playAgain.addEventListener("click", () => {
    isLoading = true;
    renderPuzzle(unscrambledWords);
    resetTextContent();
    pickNextWord();
    resetGame();
    fetchWords();
    submitBtn.disabled = true;
  });
  //QUIT GAME LOGIC
  cancel.addEventListener("click", () => {
    unscrambledText.textContent = "Thanks for playing😊";
    startGame.textContent = "Restart Game";
    result.textContent = "";
    submitBtn.disabled = true;
    nextBtn.disabled = true;
    playAgain.disabled = true;
    cancel.disabled = true;
    startGame.disabled = false;
  });
}

//RESET LOGIC
function resetGame() {
  resetBtns.innerHTML = "";
  gameAssessment.correct = 0;
  gameAssessment.correction = [];
  scrambledWords = [];
}

// //   UTILS
// function toggleDisabled(btn) {
//   btn.disabled = btn.disabled === true ? false : true;
// }

function resetTextContent() {
  userInput.value = "";
  result.textContent = "";
  gameResult.textContent = "";
  gameCorrections.textContent = "";
}

function renderPuzzle(unscrambledWords) {
  unscrambledText.textContent = isLoading
    ? "Loading...."
    : `Unscramble the word: ${unscrambledWords}`;
}

userInput.addEventListener("keyup", (e) => {
  if (e.target.value && hasStartGame) {
    submitBtn.disabled = false;
  } else {
    submitBtn.disabled = true;
  }
});

//SUBMIT LOGIC
submitBtn.addEventListener("click", () => {
  submitBtn.disabled = true;
  nextBtn.disabled = false;
  const isCorrect =
    userInput.value.trim().toLowerCase() ===
    unscrambledWords[index].toLowerCase();
  console.log(unscrambledWords[index].toLowerCase());
  if (isCorrect) {
    result.textContent = "✔️ correct";
    gameAssessment.correct++;
  } else {
    result.textContent = "❌ wrong";
    // gameAssessment.correction[0].failed.push(scrambledWords[index]);
    // gameAssessment.correction[1].corrected.push(unscrambledWords[index]);
    gameAssessment.correction.push({
      scrambled: scrambledWords[index],
      solution: unscrambledWords[index],
    });
    console.log(gameAssessment);
  }
});

//NEXT BUTTON LOGIC
nextBtn.addEventListener("click", () => {
  submitBtn.disabled = false;
  nextBtn.disabled = true;
  pickNextWord();
});
let eachLine;

function renderCorrections() {
  const correctionHeader = document.createElement("p");
  correctionHeader.style.fontWeight = "bold";
  correctionHeader.textContent = "Misspelled words";
  gameResult.appendChild(correctionHeader);

  for (let i = 0; i < gameAssessment.correction.length; i++) {
    eachLine = document.createElement("p");
    eachLine.textContent = `${gameAssessment.correction[i].scrambled} = ${gameAssessment.correction[i].solution}`;
    gameCorrections.appendChild(eachLine);
  }
}
