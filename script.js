// Elements (fresh selectors to match new HTML)
const startScreen = document.getElementById('screen-start');
const quizScreen = document.getElementById('screen-quiz');
const resultScreen = document.getElementById('screen-result');
const userForm = document.getElementById('form-user');
const nameInput = document.getElementById('input-name');
const emailInput = document.getElementById('input-email');
const nameError = document.getElementById('error-name');
const emailError = document.getElementById('error-email');
const userChip = document.getElementById('chip-user');
const progressEl = document.getElementById('text-progress');
const barFill = document.getElementById('bar-fill');
const questionWrap = document.getElementById('question-wrap');
const questionEl = document.getElementById('text-question');
const optionsEl = document.getElementById('list-options');
const nextBtn = document.getElementById('btn-next');
const submitBtn = document.getElementById('btn-submit');
const resultSummary = document.getElementById('summary');
const scorePill = document.getElementById('pill-score');
const resultEmail = document.getElementById('summary-email');
const restartBtn = document.getElementById('btn-restart');
const yearEl = document.getElementById('year');

// Modal Elements
const feedbackModal = document.getElementById('modal');
const feedbackMessage = document.getElementById('modal-msg');
const feedbackOk = document.getElementById('modal-ok');

// Footer year
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Quiz data: 10 MCQs (5 medium, 5 difficult)
const questions = [
  // Medium (1-5)
  {
    level: 'Medium',
    q: 'Which of the following is NOT a Java primitive type?',
    options: ['int', 'String', 'boolean', 'double'],
    answer: 1
  },
  {
    level: 'Medium',
    q: 'Which keyword is used to define a subclass in Java?',
    options: ['implements', 'inherits', 'extends', 'super'],
    answer: 2
  },
  {
    level: 'Medium',
    q: 'What is the correct file extension for Java source files?',
    options: ['.jav', '.java', '.class', '.jar'],
    answer: 1
  },
  {
    level: 'Medium',
    q: 'Which method is the entry point of a Java application?',
    options: ['public void start()', 'public static void main(String[] args)', 'init()', 'run()'],
    answer: 1
  },
  {
    level: 'Medium',
    q: 'Which access modifier makes members visible only within the same package?',
    options: ['private', 'protected', 'public', 'default (no modifier)'],
    answer: 3
  },
  // Difficult (6-10)
  {
    level: 'Difficult',
    q: 'In Java, which concept allows a subclass object to be referenced by a parent class type?',
    options: ['Encapsulation', 'Abstraction', 'Polymorphism', 'Composition'],
    answer: 2
  },
  {
    level: 'Difficult',
    q: 'Which exception is a checked exception?',
    options: ['NullPointerException', 'ArrayIndexOutOfBoundsException', 'IllegalArgumentException', 'IOException'],
    answer: 3
  },
  {
    level: 'Difficult',
    q: 'Which Java collection maintains insertion order and allows duplicates?',
    options: ['HashSet', 'TreeSet', 'ArrayList', 'HashMap'],
    answer: 2
  },
  {
    level: 'Difficult',
    q: 'What does the “final” keyword do when applied to a class?',
    options: ['Prevents inheritance', 'Prevents instantiation', 'Enables serialization', 'Marks it for GC sooner'],
    answer: 0
  },
  {
    level: 'Difficult',
    q: 'Which statement about interfaces in Java is true?',
    options: [
      'Interfaces can have instance fields',
      'A class can implement multiple interfaces',
      'Interfaces cannot contain default methods',
      'Interfaces must be abstract classes'
    ],
    answer: 1
  }
];

let currentIndex = 0;
let score = 0;
let selectedOptionIndex = null;
let studentName = '';
let studentEmail = '';
let isCurrentQuestionAnsweredCorrectly = false;

function showScreen(screen) {
  startScreen.classList.remove('active');
  quizScreen.classList.remove('active');
  resultScreen.classList.remove('active');
  screen.classList.add('active');
}

function validateForm() {
  let valid = true;
  nameError.textContent = '';
  emailError.textContent = '';

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();

  if (name.length < 2) {
    nameError.textContent = 'Please enter a valid name.';
    valid = false;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    emailError.textContent = 'Please enter a valid email address.';
    valid = false;
  }
  return valid;
}

function renderQuestion() {
  const q = questions[currentIndex];
  progressEl.textContent = `Question ${currentIndex + 1} of ${questions.length}`;
  questionEl.textContent = q.q;
  optionsEl.innerHTML = '';
  selectedOptionIndex = null;
  isCurrentQuestionAnsweredCorrectly = false;
  nextBtn.disabled = true;
  submitBtn.disabled = currentIndex !== questions.length - 1;

  // progress bar percent: answered questions out of total
  const percent = Math.round((currentIndex) / questions.length * 100);
  if (barFill) barFill.style.width = percent + '%';

  q.options.forEach((opt, idx) => {
    const li = document.createElement('li');
    li.textContent = opt;
    li.setAttribute('role', 'button');
    li.tabIndex = 0;
    li.addEventListener('click', () => selectOption(idx, li));
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectOption(idx, li);
      }
    });
    optionsEl.appendChild(li);
  });

  // Button states
  nextBtn.style.display = currentIndex < questions.length - 1 ? 'inline-block' : 'none';
  submitBtn.style.display = currentIndex === questions.length - 1 ? 'inline-block' : 'none';
}

function selectOption(idx, element) {
  selectedOptionIndex = idx;
  // toggle selection UI
  Array.from(optionsEl.children).forEach(li => li.classList.remove('selected'));
  element.classList.add('selected');
  const correct = questions[currentIndex].answer;
  // Immediate feedback
  if (idx === correct) {
    isCurrentQuestionAnsweredCorrectly = true;
    element.classList.add('correct');
    showFeedback(true);
    // enable next or submit
    nextBtn.disabled = currentIndex >= questions.length - 1;
    if (currentIndex === questions.length - 1) submitBtn.disabled = false;
  } else {
    element.classList.add('incorrect');
    showFeedback(false);
    nextBtn.disabled = true;
    submitBtn.disabled = true;
  }
}

function lockAndScore() {
  const correct = questions[currentIndex].answer;
  Array.from(optionsEl.children).forEach((li, idx) => {
    li.classList.remove('selected');
    if (idx === correct) li.classList.add('correct');
    if (selectedOptionIndex !== null && idx === selectedOptionIndex && idx !== correct) {
      li.classList.add('incorrect');
    }
    li.style.pointerEvents = 'none';
  });
  if (selectedOptionIndex === correct) score += 1;
}

function showResult() {
  showScreen(resultScreen);
  scorePill.textContent = `${score} / ${questions.length}`;
  const performance = score >= 8 ? 'Excellent' : score >= 5 ? 'Good' : 'Keep practicing';
  resultSummary.textContent = `Well done, ${studentName}! You scored ${score} / ${questions.length}. ${performance}!`;
  resultEmail.textContent = `Email: ${studentEmail}`;
  if (barFill) barFill.style.width = '100%';
}

// Event listeners
userForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validateForm()) return;
  studentName = nameInput.value.trim();
  studentEmail = emailInput.value.trim();
  userChip.textContent = `Welcome ${studentName}`;
  currentIndex = 0;
  score = 0;
  showScreen(quizScreen);
  renderQuestion();
});

nextBtn.addEventListener('click', () => {
  if (!isCurrentQuestionAnsweredCorrectly) return;
  lockAndScore();
  setTimeout(() => {
    currentIndex += 1;
    renderQuestion();
  }, 200);
});

submitBtn.addEventListener('click', () => {
  if (!isCurrentQuestionAnsweredCorrectly) return;
  lockAndScore();
  setTimeout(() => {
    showResult();
  }, 200);
});

restartBtn.addEventListener('click', () => {
  // Reset everything
  currentIndex = 0;
  score = 0;
  selectedOptionIndex = null;
  isCurrentQuestionAnsweredCorrectly = false;
  userChip.textContent = 'Welcome';
  if (barFill) barFill.style.width = '0%';
  showScreen(startScreen);
});

// Feedback Modal helpers
function showFeedback(isCorrect) {
  if (!feedbackModal) return;
  feedbackModal.hidden = false;
  feedbackMessage.textContent = isCorrect ? '🎉 Congrats! That’s correct.' : '❌ Oops! That’s not right, try again.';
  feedbackModal.dataset.state = isCorrect ? 'success' : 'error';
}

function hideFeedback() {
  if (!feedbackModal) return;
  feedbackModal.hidden = true;
}

feedbackOk && feedbackOk.addEventListener('click', hideFeedback);
feedbackModal && feedbackModal.addEventListener('click', (e) => { if (e.target === feedbackModal) hideFeedback(); });


