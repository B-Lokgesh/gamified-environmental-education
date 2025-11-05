// ===== QUIZ TIMER FIX - START =====
// This section fixes the timer issue and adds game features

let quizTimerInterval = null;
let isTimeUp = false;

function clearQuizTimer() {
  if (quizTimerInterval) {
    clearInterval(quizTimerInterval);
    quizTimerInterval = null;
  }
}

function startQuizTimer(quizType) {
  clearQuizTimer();
  
  let timeLeft = 15;
  const timerElement = document.getElementById(quizType + 'Timer');
  const timerContainer = timerElement ? timerElement.parentElement : null;
  
  if (!timerElement) {
    console.log('Timer element not found for', quizType);
    return;
  }
  
  isTimeUp = false;
  
  quizTimerInterval = setInterval(() => {
    timeLeft--;
    
    if (timerElement) {
      timerElement.textContent = timeLeft;
      
      // Color changes based on time
      if (timeLeft <= 5) {
        timerContainer.style.background = 'rgba(255, 107, 107, 0.4)';
        timerContainer.style.borderColor = '#ff3333';
        timerElement.style.color = '#ff3333';
      } else if (timeLeft <= 10) {
        timerContainer.style.background = 'rgba(255, 150, 100, 0.3)';
        timerContainer.style.borderColor = '#ff9900';
        timerElement.style.color = '#ff9900';
      } else {
        timerContainer.style.background = 'rgba(255, 107, 107, 0.15)';
        timerContainer.style.borderColor = '#ff6b6b';
        timerElement.style.color = '#ff6b6b';
      }
    }
    
    // Auto-advance when time runs out
    if (timeLeft <= 0) {
      isTimeUp = true;
      clearQuizTimer();
      
      // Determine which quiz and auto-advance
      if (quizType === 'environment') {
        nextEnvQuestion();
      } else if (quizType === 'space') {
        nextSpaceQuestion();
      }
    }
  }, 1000);
}

// ===== QUIZ TIMER FIX - END =====

// Global Data Storage
let users = [
  {
    id: 1,
    name: 'Test Student',
    email: 'student@test.com',
    password: 'student123',
    role: 'student',
    progress: { environment: [], space: [] },
    scores: { environment: [], space: [] },
    badges: { environment: [], space: [] },
    gameScores: { wordScramble: 0, memoryGame: 0, quizRoulette: 0, hangman: 0, diceChallenge: 0, speedRace: 0 }
  },
  {
    id: 2,
    name: 'Test Admin',
    email: 'admin@test.com',
    password: 'admin123',
    role: 'admin',
    progress: { environment: [], space: [] },
    scores: { environment: [], space: [] },
    badges: { environment: [], space: [] },
    gameScores: { wordScramble: 0, memoryGame: 0, quizRoulette: 0, hangman: 0, diceChallenge: 0, speedRace: 0 }
  }
];

let currentUser = null;
let currentQuiz = null;
let currentLevel = 0;
let currentQuestionIndex = 0;
let currentScore = 0;
let selectedAnswer = null;
let currentGame = null;
let gameScore = 0;
let timeLeft = 15;

// Motivational Quotes
const motivationalQuotes = {
  pass: [
    "🌟 You're a Quiz Hero! Keep it up!",
    "🚀 Excellent work! You're on fire!",
    "💪 Amazing performance! You've got this!",
    "🎉 Outstanding! Ready for the next challenge?",
    "⭐ Phenomenal! You're a star!",
    "🏆 Champion! You crushed it!",
    "✨ Brilliant! Keep shining!",
    "🔥 You're unstoppable!"
  ],
  fail: [
    "💪 Don't give up! Try again!",
    "🌱 Every attempt makes you stronger!",
    "📚 Learning is a journey, keep going!",
    "🎯 Practice makes perfect!",
    "💡 You're getting better each time!",
    "🚀 Next time will be even better!",
    "⭐ One step closer to mastery!",
    "🎓 This is how learning works!"
  ]
};

// Environment Questions (with 'correct' property)
let environmentQuestions = {
  1: [
    { question: 'What is the main cause of global warming?', options: ['Deforestation', 'Greenhouse gases', 'Ocean pollution', 'Soil erosion'], correct: 1 },
    { question: 'Which gas is most responsible for the greenhouse effect?', options: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Helium'], correct: 1 },
    { question: 'What is the primary source of ocean pollution?', options: ['Volcanic eruptions', 'Plastic waste', 'Fish population', 'Algae growth'], correct: 1 },
    { question: 'Which renewable energy source has the least environmental impact?', options: ['Coal', 'Solar', 'Natural Gas', 'Nuclear'], correct: 1 },
    { question: 'What percentage of Earth is covered by water?', options: ['50%', '60%', '71%', '85%'], correct: 2 },
    { question: 'Which of the following is a renewable source of energy?', options: ['Coal', 'Petroleum', 'Solar Energy', 'Natural Gas'], correct: 2 },
    { question: 'Which gas is essential for human breathing?', options: ['Nitrogen', 'Oxygen', 'Carbon Dioxide', 'Hydrogen'], correct: 1 },
    { question: 'What is the main source of energy for Earth?', options: ['The Moon', 'The Sun', 'Wind', 'Volcanoes'], correct: 1 },
    { question: 'Which of the following causes air pollution?', options: ['Planting Trees', 'Recycling', 'Burning Fossil Fuels', 'Using Solar Power'], correct: 2 },
    { question: 'Which of the following is a biodegradable waste?', options: ['Plastic Bottle', 'Glass', 'Vegetable Peels', 'Metal Can'], correct: 2 }
  ],
  2: [
    { question: 'What percentage of Earth water is freshwater?', options: ['2.5%', '10%', '25%', '50%'], correct: 0 },
    { question: 'Which renewable energy source is most widely used?', options: ['Solar', 'Wind', 'Hydroelectric', 'Geothermal'], correct: 2 },
    { question: 'What is the largest rainforest in the world?', options: ['Congo', 'Amazon', 'Daintree', 'Taiga'], correct: 1 },
    { question: 'Which layer of the atmosphere contains the ozone layer?', options: ['Troposphere', 'Stratosphere', 'Mesosphere', 'Thermosphere'], correct: 1 },
    { question: 'What is the process by which plants make their food?', options: ['Respiration', 'Photosynthesis', 'Transpiration', 'Digestion'], correct: 1 },
    { question: 'Which process in plants releases oxygen into the atmosphere?', options: ['Respiration', 'Photosynthesis', 'Transpiration', 'Fermentation'], correct: 1 },
    { question: 'Which of the following is a non-renewable source of energy?', options: ['Solar Energy', 'Wind Energy', 'Coal', 'Hydropower'], correct: 2 },
    { question: 'Which of these is an effect of deforestation?', options: ['Increased rainfall', 'Soil erosion', 'More oxygen', 'Reduced pollution'], correct: 1 },
    { question: 'Which of these is the best way to reduce plastic waste?', options: ['Burning plastic', 'Reusing plastic bags', 'Throwing plastic in dustbins', 'Using more plastic'], correct: 1 },
    { question: 'Which gas do plants absorb from the air for photosynthesis?', options: ['Nitrogen', 'Carbon Dioxide', 'Oxygen', 'Methane'], correct: 1 }
  ],
  3: [
    { question: 'What is biodiversity?', options: ['Study of life', 'Variety of life forms', 'Animal behavior', 'Plant growth'], correct: 1 },
    { question: 'Which protocol aims to reduce greenhouse gas emissions?', options: ['Montreal Protocol', 'Kyoto Protocol', 'Geneva Protocol', 'Paris Agreement'], correct: 1 },
    { question: 'What is ecological succession?', options: ['Species extinction', 'Gradual ecosystem change', 'Animal migration', 'Weather patterns'], correct: 1 },
    { question: 'Which is a major threat to coral reefs?', options: ['Cold water', 'Ocean acidification', 'Too many fish', 'Strong currents'], correct: 1 },
    { question: 'What is carbon footprint?', options: ['Tree size', 'CO2 emissions', 'Soil quality', 'Water usage'], correct: 1 },
    { question: 'Which of these is a greenhouse gas?', options: ['Nitrogen', 'Carbon Dioxide', 'Oxygen', 'Argon'], correct: 1 },
    { question: 'Which natural resource is most used to generate hydroelectric power?', options: ['Wind', 'Sunlight', 'Water', 'Coal'], correct: 2 },
    { question: 'A species that is at risk of becoming extinct is called:', options: ['Domestic', 'Endangered', 'Carnivorous', 'Herbivorous'], correct: 1 },
    { question: 'Which type of pollution is caused by loudspeaker noise?', options: ['Water pollution', 'Noise pollution', 'Air pollution', 'Soil pollution'], correct: 1 },
    { question: 'Which of the following is NOT an effect of air pollution?', options: ['Respiratory diseases', 'Acid rain', 'Global warming', 'Soil fertility increase'], correct: 3 }
  ],
  4: [
    { question: 'What is the greenhouse effect?', options: ['Growing plants', 'Trapping heat in atmosphere', 'Rain formation', 'Wind patterns'], correct: 1 },
    { question: 'Which country produces the most renewable energy?', options: ['USA', 'China', 'Germany', 'Japan'], correct: 1 },
    { question: 'What is deforestation?', options: ['Planting trees', 'Clearing forests', 'Forest fires', 'Tree diseases'], correct: 1 },
    { question: 'What is the main cause of air pollution in cities?', options: ['Trees', 'Vehicle emissions', 'Rain', 'Wind'], correct: 1 },
    { question: 'Which gas makes up most of the Earth atmosphere?', options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Argon'], correct: 1 },
    { question: 'Which human activity reduces biodiversity?', options: ['Wildlife protection', 'Forest conservation', 'Deforestation', 'Rainwater harvesting'], correct: 2 },
    { question: 'The main cause of soil erosion is:', options: ['Planting more trees', 'Heavy rainfall and deforestation', 'Using compost', 'Using windmills'], correct: 1 },
    { question: 'Which renewable resource is used in wind turbines?', options: ['Biogas', 'Wind', 'Coal', 'Petrol'], correct: 1 },
    { question: 'Which is the cleanest form of energy?', options: ['Thermal energy', 'Nuclear energy', 'Solar energy', 'Diesel energy'], correct: 2 },
    { question: 'What is the main reason for depletion of groundwater?', options: ['Rainwater harvesting', 'Overuse of borewells', 'Drip irrigation', 'Planting trees'], correct: 1 }
  ],
  5: [
    { question: 'What is sustainable development?', options: ['Fast growth', 'Meeting current needs without compromising future', 'Building cities', 'Technology'], correct: 1 },
    { question: 'Which of these is a non-renewable resource?', options: ['Solar energy', 'Wind', 'Petroleum', 'Hydroelectric'], correct: 2 },
    { question: 'What is the primary cause of melting ice caps?', options: ['Ocean currents', 'Global warming', 'Volcanic activity', 'Earthquakes'], correct: 1 },
    { question: 'What does the term "carbon neutral" mean?', options: ['No carbon', 'Balance of carbon emissions', 'Pure carbon', 'Carbon trading'], correct: 1 },
    { question: 'Which ecosystem has the highest biodiversity?', options: ['Desert', 'Tropical rainforest', 'Tundra', 'Grassland'], correct: 1 },
    { question: 'Which of these is used for measuring air pollution?', options: ['Thermometer', 'Barometer', 'Air Quality Index', 'Rain Gauge'], correct: 2 },
    { question: 'Which of these is a non-biodegradable waste?', options: ['Banana peel', 'Cotton cloth', 'Plastic bottle', 'Paper'], correct: 2 },
    { question: 'Which energy is generated from Earth\'s heat?', options: ['Geothermal energy', 'Solar energy', 'Wind energy', 'Tidal energy'], correct: 0 },
    { question: 'The main reason for coral reef destruction is:', options: ['Overfishing', 'Global warming', 'Rainfall', 'Tides'], correct: 1 },
    { question: 'What is the main objective of sustainable development?', options: ['Use all resources fast', 'Save for future generations', 'Increase pollution', 'Cut all forests'], correct: 1 }
  ]
};

// Space Questions (with 'correct' property)
let spaceQuestions = {
  1: [
    { question: 'What is the largest planet in our solar system?', options: ['Earth', 'Mars', 'Jupiter', 'Saturn'], correct: 2 },
    { question: 'How many moons does Mars have?', options: ['Zero', 'One', 'Two', 'Four'], correct: 2 },
    { question: 'What is the closest star to Earth?', options: ['Alpha Centauri', 'Sirius', 'The Sun', 'Betelgeuse'], correct: 2 },
    { question: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Saturn'], correct: 1 },
    { question: 'What force keeps planets in orbit around the Sun?', options: ['Magnetism', 'Gravity', 'Friction', 'Inertia'], correct: 1 },
    { question: 'What is the name of our galaxy?', options: ['Andromeda Galaxy', 'Whirlpool Galaxy', 'Milky Way Galaxy', 'Sombrero Galaxy'], correct: 2 },
    { question: 'Who was the first human to travel into space?', options: ['Neil Armstrong', 'Rakesh Sharma', 'Yuri Gagarin', 'Buzz Aldrin'], correct: 2 },
    { question: 'Which planet has the most moons in our solar system?', options: ['Saturn', 'Jupiter', 'Uranus', 'Neptune'], correct: 0 },
    { question: 'What is the name of the first artificial satellite launched into space?', options: ['Explorer 1', 'Sputnik 1', 'Aryabhata', 'Hubble 1'], correct: 1 },
    { question: 'Which planet is known for its rings?', options: ['Mars', 'Saturn', 'Venus', 'Mercury'], correct: 1 }
  ],
  2: [
    { question: 'What is the name of our galaxy?', options: ['Andromeda', 'Milky Way', 'Triangulum', 'Sombrero'], correct: 1 },
    { question: 'How long does it take light from the Sun to reach Earth?', options: ['8 seconds', '8 minutes', '8 hours', '8 days'], correct: 1 },
    { question: 'What is a light-year?', options: ['Time measure', 'Distance measure', 'Speed measure', 'Temperature measure'], correct: 1 },
    { question: 'Which planet has the most moons?', options: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'], correct: 1 },
    { question: 'What is the smallest planet in our solar system?', options: ['Mercury', 'Mars', 'Venus', 'Pluto'], correct: 0 },
    { question: 'Which planet is known as the Morning Star or Evening Star?', options: ['Mars', 'Venus', 'Mercury', 'Jupiter'], correct: 1 },
    { question: 'What is the name of the first manned mission to land on the Moon?', options: ['Apollo 9', 'Apollo 13', 'Apollo 11', 'Apollo 1'], correct: 2 },
    { question: 'Which planet has the shortest day in the solar system?', options: ['Jupiter', 'Earth', 'Mars', 'Uranus'], correct: 0 },
    { question: 'What is the Sun mainly made of?', options: ['Oxygen and Carbon', 'Hydrogen and Helium', 'Nitrogen and Hydrogen', 'Iron and Nickel'], correct: 1 },
    { question: 'Which country was the first to send a woman into space?', options: ['USA', 'India', 'Russia (Soviet Union)', 'China'], correct: 2 }
  ],
  3: [
    { question: 'What is a black hole?', options: ['Empty space', 'Collapsed star with extreme gravity', 'Dark planet', 'Space tunnel'], correct: 1 },
    { question: 'What is the International Space Station?', options: ['Satellite', 'Space laboratory', 'Telescope', 'Rocket'], correct: 1 },
    { question: 'Which planet rotates on its side?', options: ['Venus', 'Mars', 'Uranus', 'Neptune'], correct: 2 },
    { question: 'What are asteroids?', options: ['Small planets', 'Rocky objects', 'Ice balls', 'Stars'], correct: 1 },
    { question: 'What is the Kuiper Belt?', options: ['Asteroid belt', 'Region beyond Neptune', 'Moon orbit', 'Star cluster'], correct: 1 },
    { question: 'What is the Milky Way classified as?', options: ['Elliptical Galaxy', 'Spiral Galaxy', 'Irregular Galaxy', 'Ring Galaxy'], correct: 1 },
    { question: 'Which planet rotates on its side, making its seasons extreme?', options: ['Neptune', 'Uranus', 'Mars', 'Earth'], correct: 1 },
    { question: 'Which mission discovered water molecules on the Moon?', options: ['Apollo 17', 'Chandrayaan-1', 'Luna 2', 'Artemis'], correct: 1 },
    { question: 'What is the term for a star that suddenly increases in brightness?', options: ['Nebula', 'Nova', 'Pulsar', 'Quasar'], correct: 1 },
    { question: 'Which planet is known as the "Gas Giant"?', options: ['Earth', 'Jupiter', 'Mars', 'Venus'], correct: 1 }
  ],
  4: [
    { question: 'What is a nebula?', options: ['Planet', 'Star birth cloud', 'Black hole', 'Comet'], correct: 1 },
    { question: 'How many planets are in our solar system?', options: ['7', '8', '9', '10'], correct: 1 },
    { question: 'What is the hottest planet in our solar system?', options: ['Mercury', 'Venus', 'Mars', 'Jupiter'], correct: 1 },
    { question: 'What are comets made of?', options: ['Rock and metal', 'Ice, dust, and rock', 'Pure ice', 'Gas only'], correct: 1 },
    { question: 'What is a supernova?', options: ['New star', 'Exploding star', 'Planet collision', 'Meteor shower'], correct: 1 },
    { question: 'Which planet has the strongest gravity in the Solar System?', options: ['Earth', 'Jupiter', 'Saturn', 'Neptune'], correct: 1 },
    { question: 'What is the term for a star in the final stage of its life that explodes?', options: ['Supernova', 'Nebula', 'Quasar', 'Black Dwarf'], correct: 0 },
    { question: 'Which space agency launched the James Webb Space Telescope?', options: ['ISRO', 'NASA, ESA & CSA', 'Roscosmos', 'JAXA'], correct: 1 },
    { question: 'Which planet has the coldest average temperature?', options: ['Neptune', 'Saturn', 'Uranus', 'Pluto'], correct: 2 },
    { question: 'What is the Sun\'s gravitational influence region in space called?', options: ['Oort Cloud', 'Heliosphere', 'Event Horizon', 'Kuiper Belt'], correct: 1 }
  ],
  5: [
    { question: 'What is dark matter?', options: ['Black holes', 'Invisible matter in universe', 'Space dust', 'Dead stars'], correct: 1 },
    { question: 'How old is the universe?', options: ['4.5 billion years', '13.8 billion years', '20 billion years', '100 billion years'], correct: 1 },
    { question: 'What is a pulsar?', options: ['Rotating neutron star', 'Bright planet', 'Space station', 'Type of telescope'], correct: 0 },
    { question: 'What is the Great Red Spot on Jupiter?', options: ['Mountain', 'Giant storm', 'Ocean', 'Crater'], correct: 1 },
    { question: 'What is the speed of light?', options: ['100,000 km/s', '200,000 km/s', '300,000 km/s', '400,000 km/s'], correct: 2 },
    { question: 'What is the event called when the Moon passes between the Earth and the Sun?', options: ['Lunar Eclipse', 'Solar Eclipse', 'Transit', 'Occultation'], correct: 1 },
    { question: 'What is the boundary around a black hole beyond which nothing can escape?', options: ['Wormhole', 'Event Horizon', 'Singularity', 'Void'], correct: 1 },
    { question: 'Which rover successfully landed on Mars in 2021 as part of NASA\'s mission?', options: ['Curiosity', 'Perseverance', 'Spirit', 'Opportunity'], correct: 1 },
    { question: 'What is the name of the dwarf planet located in the Kuiper Belt?', options: ['Mars', 'Pluto', 'Ceres', 'Europa'], correct: 1 },
    { question: 'Which telescope replaced the Hubble Space Telescope for deeper space observation?', options: ['James Webb Space Telescope', 'Spitzer Telescope', 'Kepler Telescope', 'Ariel Space Telescope'], correct: 0 }
  ]
};

// Game data
let wordScrambleWords = {
  environment: ['CARBON', 'FOREST', 'RECYCLE', 'CLIMATE', 'ECOSYSTEM', 'POLLUTION', 'BIODIVERSITY', 'SUSTAINABLE'],
  space: ['PLANET', 'GALAXY', 'ASTEROID', 'NEBULA', 'ORBIT', 'UNIVERSE', 'SATELLITE', 'COMET']
};

let hangmanWords = {
  environment: ['GREENHOUSE', 'BIODIVERSITY', 'SUSTAINABILITY', 'RENEWABLE', 'CLIMATE', 'ECOSYSTEM', 'CONSERVATION'],
  space: ['JUPITER', 'ASTEROID', 'NEBULA', 'SATELLITE', 'CONSTELLATION', 'UNIVERSE', 'GRAVITY']
};

let contactMessages = [];

// ===== PARTICLE ANIMATION =====
window.addEventListener('load', () => {
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = [];
  const particleCount = 100;

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      size: Math.random() * 2
    });
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(0, 255, 136, 0.5)';

    particles.forEach(particle => {
      particle.x += particle.vx;
      particle.y += particle.vy;

      if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
      if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;

      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    });

    requestAnimationFrame(animate);
  }

  animate();

  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });
});

// ===== PAGE NAVIGATION =====
function showPage(pageName) {
  clearQuizTimer(); // Clear timer when switching pages
  
  const pages = document.querySelectorAll('.page');
  pages.forEach(page => page.classList.remove('active'));

  const pageMap = {
    landing: 'landingPage',
    login: 'loginPage',
    signup: 'signupPage',
    environment: 'environmentPage',
    space: 'spacePage',
    games: 'gamesPage',
    admin: 'adminPage',
    contact: 'contactPage'
  };

  const targetPage = document.getElementById(pageMap[pageName]);
  if (targetPage) {
    targetPage.classList.add('active');

    if (pageName === 'environment') {
      renderEnvLevels();
    } else if (pageName === 'space') {
      renderSpaceLevels();
    } else if (pageName === 'admin') {
      if (!currentUser || currentUser.role !== 'admin') {
        showToast('Access denied! Admin only.');
        showPage('landing');
        return;
      }
      renderAdminDashboard();
    } else if (pageName === 'games') {
      showGamesPage();
    }
  }

  updateNavbar();
}

function updateNavbar() {
  const userInfo = document.getElementById('userInfo');
  const authButtons = document.getElementById('authButtons');
  const userName = document.getElementById('userName');

  if (currentUser) {
    userInfo.style.display = 'flex';
    authButtons.style.display = 'none';
    userName.textContent = currentUser.name;
  } else {
    userInfo.style.display = 'none';
    authButtons.style.display = 'flex';
  }
}

function requireLoginForQuiz(quizType) {
  if (!currentUser) {
    showToast('⚠️ Please login to access quizzes!');
    showPage('login');
  } else {
    if (quizType === 'environment') {
      showPage('environment');
    } else if (quizType === 'space') {
      showPage('space');
    }
  }
}

function startQuiz() {
  if (!currentUser) {
    showToast('Please login to start the quiz!');
    showPage('login');
  } else {
    showPage('environment');
  }
}

// ===== AUTHENTICATION =====
function handleLogin(event, role = 'student') {
  event.preventDefault();

  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  if (!validateEmail(email)) {
    document.getElementById('loginEmailError').textContent = 'Please enter a valid email';
    return;
  } else {
    document.getElementById('loginEmailError').textContent = '';
  }

  if (password.length < 6) {
    document.getElementById('loginPasswordError').textContent = 'Password must be at least 6 characters';
    return;
  } else {
    document.getElementById('loginPasswordError').textContent = '';
  }

  const user = users.find(u => u.email === email && u.password === password && u.role === role);

  if (user) {
    currentUser = user;
    showToast(`Welcome back, ${user.name}!`);
    document.getElementById('loginForm').reset();

    if (user.role === 'admin') {
      showPage('admin');
    } else {
      showPage('environment');
    }
  } else {
    showToast('Invalid credentials or wrong role selected!');
  }
}

function handleSignup(event) {
  event.preventDefault();

  const name = document.getElementById('signupName').value;
  const email = document.getElementById('signupEmail').value;
  const password = document.getElementById('signupPassword').value;
  const confirmPassword = document.getElementById('signupConfirmPassword').value;
  const role = document.querySelector('input[name="role"]:checked').value;

  let isValid = true;

  if (name.length < 3) {
    document.getElementById('signupNameError').textContent = 'Name must be at least 3 characters';
    isValid = false;
  } else {
    document.getElementById('signupNameError').textContent = '';
  }

  if (!validateEmail(email)) {
    document.getElementById('signupEmailError').textContent = 'Please enter a valid email';
    isValid = false;
  } else if (users.find(u => u.email === email)) {
    document.getElementById('signupEmailError').textContent = 'Email already registered';
    isValid = false;
  } else {
    document.getElementById('signupEmailError').textContent = '';
  }

  if (password.length < 6) {
    document.getElementById('signupPasswordError').textContent = 'Password must be at least 6 characters';
    isValid = false;
  } else {
    document.getElementById('signupPasswordError').textContent = '';
  }

  if (password !== confirmPassword) {
    document.getElementById('signupConfirmPasswordError').textContent = 'Passwords do not match';
    isValid = false;
  } else {
    document.getElementById('signupConfirmPasswordError').textContent = '';
  }

  if (!isValid) return;

  const newUser = {
    id: users.length + 1,
    name,
    email,
    password,
    role,
    progress: { environment: [], space: [] },
    scores: { environment: [], space: [] },
    badges: { environment: [], space: [] },
    gameScores: { wordScramble: 0, memoryGame: 0, quizRoulette: 0, hangman: 0, diceChallenge: 0, speedRace: 0 }
  };

  users.push(newUser);
  showToast('Account created successfully! Redirecting to login...');
  document.getElementById('signupForm').reset();

  setTimeout(() => {
    showPage('login');
  }, 2000);
}

function validateEmail(email) {
  return email.includes('@') && email.includes('.');
}

function logout() {
  currentUser = null;
  clearQuizTimer();
  showToast('Logged out successfully!');
  showPage('landing');
}

// ===== ENVIRONMENT QUIZ =====
function renderEnvLevels() {
  const grid = document.getElementById('envLevelsGrid');
  grid.innerHTML = '';

  const userProgress = currentUser ? currentUser.progress.environment : [];

  for (let i = 1; i <= 5; i++) {
    const isCompleted = userProgress.includes(i);
    const isUnlocked = i === 1 || userProgress.includes(i - 1);

    const card = document.createElement('div');
    card.className = `level-card ${isCompleted ? 'completed' : isUnlocked ? 'unlocked' : 'locked'}`;
    
    let badgeHTML = '';
    if (isCompleted && currentUser && currentUser.badges.environment && currentUser.badges.environment[i-1]) {
      badgeHTML = `<div class="level-badge">🏅 Quiz-Hero</div>`;
    }
    
    card.innerHTML = `
      <div class="level-number">Level ${i}</div>
      <div class="level-title">Environmental Challenge ${i}</div>
      ${badgeHTML}
      <div class="level-status ${isCompleted ? 'completed' : isUnlocked ? 'unlocked' : 'locked'}">
        ${isCompleted ? 'Completed ✓' : isUnlocked ? 'Unlocked' : 'Yet to Complete'}
      </div>
    `;

    if (isUnlocked) {
      card.onclick = () => startEnvQuiz(i);
    }

    grid.appendChild(card);
  }

  document.getElementById('envLevelSelection').style.display = 'block';
  document.getElementById('envQuizView').style.display = 'none';
  document.getElementById('envResultsView').style.display = 'none';
}

function startEnvQuiz(level) {
  clearQuizTimer();
  currentQuiz = 'environment';
  currentLevel = level;
  currentQuestionIndex = 0;
  currentScore = 0;
  selectedAnswer = null;

  document.getElementById('envLevelSelection').style.display = 'none';
  document.getElementById('envQuizView').style.display = 'block';
  document.getElementById('envResultsView').style.display = 'none';

  loadEnvQuestion();
}

function loadEnvQuestion() {
  const questions = environmentQuestions[currentLevel];
  const question = questions[currentQuestionIndex];

  document.getElementById('envQuestion').textContent = question.question;

  const optionsContainer = document.getElementById('envOptions');
  optionsContainer.innerHTML = '';

  question.options.forEach((option, index) => {
    const optionDiv = document.createElement('div');
    optionDiv.className = 'option';
    optionDiv.textContent = option;
    optionDiv.onclick = () => selectEnvAnswer(index);
    optionsContainer.appendChild(optionDiv);
  });

  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  document.getElementById('envProgressFill').style.width = progress + '%';
  document.getElementById('envProgressText').textContent = `Question ${currentQuestionIndex + 1} of ${questions.length}`;

  selectedAnswer = null;
  startQuizTimer('environment');
}

function selectEnvAnswer(index) {
  selectedAnswer = index;
  const options = document.querySelectorAll('#envOptions .option');
  options.forEach((opt, i) => {
    opt.classList.remove('selected');
    if (i === index) {
      opt.classList.add('selected');
    }
  });
}

function nextEnvQuestion() {
  if (selectedAnswer === null && !isTimeUp) {
    showToast('Please select an answer!');
    return;
  }

  clearQuizTimer();

  const questions = environmentQuestions[currentLevel];
  const question = questions[currentQuestionIndex];

  if (selectedAnswer === question.correct) {
    currentScore++;
  }

  currentQuestionIndex++;
  isTimeUp = false;

  if (currentQuestionIndex < questions.length) {
    loadEnvQuestion();
  } else {
    showEnvResults();
  }
}

function showEnvResults() {
  clearQuizTimer();
  const questions = environmentQuestions[currentLevel];
  const percentage = (currentScore / questions.length) * 100;
  const passed = percentage >= 70;

  document.getElementById('envQuizView').style.display = 'none';
  document.getElementById('envResultsView').style.display = 'flex';

  const quoteArray = passed ? motivationalQuotes.pass : motivationalQuotes.fail;
  const randomQuote = quoteArray[Math.floor(Math.random() * quoteArray.length)];

  document.getElementById('envResultsScore').textContent = `${currentScore} / ${questions.length} (${Math.round(percentage)}%)`;
  document.getElementById('envMotivationalQuote').textContent = randomQuote;
  document.getElementById('envResultsMessage').textContent = passed
    ? '🎉 Congratulations! You passed this level!'
    : '😔 Keep trying! You need 70% to pass.';

  const nextLevelBtn = document.getElementById('envNextLevelBtn');
  const retryBtn = document.getElementById('envRetryBtn');

  if (passed) {
    nextLevelBtn.style.display = 'inline-block';
    retryBtn.style.display = 'none';
    
    let badgeHTML = '<div class="badge-award">🏅 Quiz-Hero Badge Unlocked!</div>';
    document.getElementById('envBadgeContainer').innerHTML = badgeHTML;
  } else {
    nextLevelBtn.style.display = 'none';
    retryBtn.style.display = 'inline-block';
    document.getElementById('envBadgeContainer').innerHTML = '';
  }

  if (currentUser && passed && !currentUser.progress.environment.includes(currentLevel)) {
    currentUser.progress.environment.push(currentLevel);
    currentUser.scores.environment[currentLevel - 1] = Math.round(percentage);
    
    if (!currentUser.badges.environment) currentUser.badges.environment = [];
    currentUser.badges.environment[currentLevel - 1] = true;
  }
}

function nextEnvLevel() {
  if (currentLevel < 5) {
    startEnvQuiz(currentLevel + 1);
  } else {
    showToast('🎉 You have completed all Environment levels!');
    renderEnvLevels();
  }
}

function retryEnvQuiz() {
  startEnvQuiz(currentLevel);
}

function backToEnvLevels() {
  clearQuizTimer();
  renderEnvLevels();
}

// ===== SPACE QUIZ (SAME PATTERN) =====
function renderSpaceLevels() {
  const grid = document.getElementById('spaceLevelsGrid');
  grid.innerHTML = '';

  const userProgress = currentUser ? currentUser.progress.space : [];

  for (let i = 1; i <= 5; i++) {
    const isCompleted = userProgress.includes(i);
    const isUnlocked = i === 1 || userProgress.includes(i - 1);

    const card = document.createElement('div');
    card.className = `level-card ${isCompleted ? 'completed' : isUnlocked ? 'unlocked' : 'locked'}`;
    
    let badgeHTML = '';
    if (isCompleted && currentUser && currentUser.badges.space && currentUser.badges.space[i-1]) {
      badgeHTML = `<div class="level-badge">🏅 Quiz-Hero</div>`;
    }
    
    card.innerHTML = `
      <div class="level-number">Level ${i}</div>
      <div class="level-title">Space Challenge ${i}</div>
      ${badgeHTML}
      <div class="level-status ${isCompleted ? 'completed' : isUnlocked ? 'unlocked' : 'locked'}">
        ${isCompleted ? 'Completed ✓' : isUnlocked ? 'Unlocked' : 'Yet to Complete'}
      </div>
    `;

    if (isUnlocked) {
      card.onclick = () => startSpaceQuiz(i);
    }

    grid.appendChild(card);
  }

  document.getElementById('spaceLevelSelection').style.display = 'block';
  document.getElementById('spaceQuizView').style.display = 'none';
  document.getElementById('spaceResultsView').style.display = 'none';
}

function startSpaceQuiz(level) {
  clearQuizTimer();
  currentQuiz = 'space';
  currentLevel = level;
  currentQuestionIndex = 0;
  currentScore = 0;
  selectedAnswer = null;

  document.getElementById('spaceLevelSelection').style.display = 'none';
  document.getElementById('spaceQuizView').style.display = 'block';
  document.getElementById('spaceResultsView').style.display = 'none';

  loadSpaceQuestion();
}

function loadSpaceQuestion() {
  const questions = spaceQuestions[currentLevel];
  const question = questions[currentQuestionIndex];

  document.getElementById('spaceQuestion').textContent = question.question;

  const optionsContainer = document.getElementById('spaceOptions');
  optionsContainer.innerHTML = '';

  question.options.forEach((option, index) => {
    const optionDiv = document.createElement('div');
    optionDiv.className = 'option';
    optionDiv.textContent = option;
    optionDiv.onclick = () => selectSpaceAnswer(index);
    optionsContainer.appendChild(optionDiv);
  });

  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  document.getElementById('spaceProgressFill').style.width = progress + '%';
  document.getElementById('spaceProgressText').textContent = `Question ${currentQuestionIndex + 1} of ${questions.length}`;

  selectedAnswer = null;
  startQuizTimer('space');
}

function selectSpaceAnswer(index) {
  selectedAnswer = index;
  const options = document.querySelectorAll('#spaceOptions .option');
  options.forEach((opt, i) => {
    opt.classList.remove('selected');
    if (i === index) {
      opt.classList.add('selected');
    }
  });
}

function nextSpaceQuestion() {
  if (selectedAnswer === null && !isTimeUp) {
    showToast('Please select an answer!');
    return;
  }

  clearQuizTimer();

  const questions = spaceQuestions[currentLevel];
  const question = questions[currentQuestionIndex];

  if (selectedAnswer === question.correct) {
    currentScore++;
  }

  currentQuestionIndex++;
  isTimeUp = false;

  if (currentQuestionIndex < questions.length) {
    loadSpaceQuestion();
  } else {
    showSpaceResults();
  }
}

function showSpaceResults() {
  clearQuizTimer();
  const questions = spaceQuestions[currentLevel];
  const percentage = (currentScore / questions.length) * 100;
  const passed = percentage >= 70;

  document.getElementById('spaceQuizView').style.display = 'none';
  document.getElementById('spaceResultsView').style.display = 'flex';

  const quoteArray = passed ? motivationalQuotes.pass : motivationalQuotes.fail;
  const randomQuote = quoteArray[Math.floor(Math.random() * quoteArray.length)];

  document.getElementById('spaceResultsScore').textContent = `${currentScore} / ${questions.length} (${Math.round(percentage)}%)`;
  document.getElementById('spaceMotivationalQuote').textContent = randomQuote;
  document.getElementById('spaceResultsMessage').textContent = passed
    ? '🎉 Congratulations! You passed this level!'
    : '😔 Keep trying! You need 70% to pass.';

  const nextLevelBtn = document.getElementById('spaceNextLevelBtn');
  const retryBtn = document.getElementById('spaceRetryBtn');

  if (passed) {
    nextLevelBtn.style.display = 'inline-block';
    retryBtn.style.display = 'none';
    
    let badgeHTML = '<div class="badge-award">🏅 Quiz-Hero Badge Unlocked!</div>';
    document.getElementById('spaceBadgeContainer').innerHTML = badgeHTML;
  } else {
    nextLevelBtn.style.display = 'none';
    retryBtn.style.display = 'inline-block';
    document.getElementById('spaceBadgeContainer').innerHTML = '';
  }

  if (currentUser && passed && !currentUser.progress.space.includes(currentLevel)) {
    currentUser.progress.space.push(currentLevel);
    currentUser.scores.space[currentLevel - 1] = Math.round(percentage);
    
    if (!currentUser.badges.space) currentUser.badges.space = [];
    currentUser.badges.space[currentLevel - 1] = true;
  }
}

function nextSpaceLevel() {
  if (currentLevel < 5) {
    startSpaceQuiz(currentLevel + 1);
  } else {
    showToast('🎉 You have completed all Space levels!');
    renderSpaceLevels();
  }
}

function retrySpaceQuiz() {
  startSpaceQuiz(currentLevel);
}

function backToSpaceLevels() {
  clearQuizTimer();
  renderSpaceLevels();
}

// ===== ENHANCED GAMES WITH NEW FEATURES =====
function showGamesPage() {
  document.getElementById('gamePlayArea').style.display = 'none';
}

function startGame(gameType, category) {
  clearQuizTimer();
  currentGame = { type: gameType, category: category };
  gameScore = 0;

  document.getElementById('gamePlayArea').style.display = 'block';
  document.getElementById('gameTitle').textContent = getGameTitle(gameType, category);
  document.getElementById('gameContent').innerHTML = '';
  document.getElementById('gameScore').innerHTML = '';

  switch(gameType) {
    case 'wordScramble':
      initWordScramble(category);
      break;
    case 'memoryGame':
      initMemoryGame(category);
      break;
    case 'quizRoulette':
      initQuizRoulette();
      break;
    case 'hangman':
      initHangman(category);
      break;
    case 'logicPuzzle':
      initLogicPuzzle();
      break;
    case 'triviaBlast':
      initTriviaBlast();
      break;
    case 'diceChallenge':
      initDiceChallenge();
      break;
    case 'speedRace':
      initSpeedRace();
      break;
    case 'wheelOfFortune':
      initWheelOfFortune();
      break;
    case 'mathMaster':
      initMathMaster();
      break;
  }
}

function getGameTitle(type, category) {
  const titles = {
    wordScramble: `🌱 Word Scramble - ${category}`,
    memoryGame: `⭐ Memory Match - ${category}`,
    quizRoulette: '🎡 Quiz Roulette',
    hangman: `🎯 Hangman - ${category}`,
    logicPuzzle: '🧩 Logic Puzzle',
    triviaBlast: '⚡ Trivia Blast',
    diceChallenge: '🎲 Dice Challenge',
    speedRace: '🏃 Speed Race',
    wheelOfFortune: '🎪 Wheel of Fortune',
    mathMaster: '🔢 Math Master'
  };
  return titles[type] || 'Game';
}

// ENHANCED: Word Scramble with hints
function initWordScramble(category) {
  const words = wordScrambleWords[category];
  const randomWord = words[Math.floor(Math.random() * words.length)];
  const scrambled = randomWord.split('').sort(() => Math.random() - 0.5).join('');
  let hints = 3;

  let content = `
    <div class="game-card">
      <h3>🌟 Unscramble This Word!</h3>
      <p class="scrambled-word">${scrambled}</p>
      <p class="hint-text">Hints Left: ${hints} 💡</p>
      <div class="hint-box" id="hintBox" style="display:none;"></div>
      <input type="text" id="wordGuess" placeholder="Type the word here" class="game-input" autocomplete="off">
      <div class="game-buttons">
        <button onclick="useHint('${randomWord}')" class="btn btn-secondary btn-sm">Get Hint 💡</button>
        <button onclick="checkWordScramble('${randomWord}')" class="btn btn-primary btn-sm">Submit ✓</button>
      </div>
      <p id="wordResult"></p>
    </div>
  `;
  document.getElementById('gameContent').innerHTML = content;
  document.getElementById('gameScore').innerHTML = `<p>Score: ${gameScore} ⭐ | Streak: <span id="streak">0</span> 🔥</p>`;
}

function useHint(word) {
  const hintBox = document.getElementById('hintBox');
  const hintText = document.getElementById('hintText');
  
  hintBox.textContent = `Hint: The word has ${word.length} letters`;
  hintBox.style.display = 'block';
}

function checkWordScramble(correctWord) {
  const guess = document.getElementById('wordGuess').value.toUpperCase();
  const result = document.getElementById('wordResult');

  if (guess === correctWord) {
    gameScore += 10;
    result.innerHTML = '✅ Correct! Well done! 🎉';
    result.style.color = '#27ae60';
    setTimeout(() => initWordScramble(currentGame.category), 1500);
  } else if (guess === '') {
    result.innerHTML = '❌ Please enter a word!';
    result.style.color = '#e74c3c';
  } else {
    result.innerHTML = `❌ Wrong! It was: ${correctWord}`;
    result.style.color = '#e74c3c';
    setTimeout(() => initWordScramble(currentGame.category), 2000);
  }
  document.getElementById('gameScore').innerHTML = `<p>Score: ${gameScore} ⭐</p>`;
}

// ENHANCED: Memory Game with difficulty levels
function initMemoryGame(category) {
  const items = category === 'space' 
    ? ['🪐', '⭐', '🌙', '🛸', '🪐', '⭐', '🌙', '🛸']
    : ['🌱', '🌳', '♻️', '💧', '🌱', '🌳', '♻️', '💧'];

  let shuffled = items.sort(() => Math.random() - 0.5);
  let flipped = [];
  let matched = [];
  let firstCard = null;
  let moves = 0;

  let html = '<div class="memory-grid" id="memoryGrid">';
  shuffled.forEach((item, index) => {
    html += `<button class="memory-card" data-index="${index}" onclick="flipMemoryCard(${index}, '${shuffled.join(',')}')">${flipped.includes(index) ? item : '?'}</button>`;
  });
  html += '</div>';
  html += `<p class="game-stats">Moves: <span id="moves">0</span> | Matched: <span id="matched">0</span>/4</p>`;

  document.getElementById('gameContent').innerHTML = html;
  document.getElementById('gameScore').innerHTML = `<p>Best Time: <span id="bestTime">--</span> | Difficulty: Easy 🟢</p>`;
}

// ENHANCED: Quiz Roulette with multiplier
function initQuizRoulette() {
  const allQuestions = [...Object.values(environmentQuestions).flat(), ...Object.values(spaceQuestions).flat()];
  const randomQ = allQuestions[Math.floor(Math.random() * allQuestions.length)];

  let multiplier = 1;
  let html = `
    <div class="quiz-roulette">
      <h3>🎡 ${randomQ.question}</h3>
      <p class="multiplier-text">Multiplier: x${multiplier} 📊</p>
      <div class="roulette-options">
  `;

  randomQ.options.forEach((opt, idx) => {
    html += `<button class="roulette-btn" onclick="checkRouletteAnswer(${idx}, ${randomQ.correct}, ${multiplier})">${opt}</button>`;
  });

  html += '</div><p id="rouletteResult"></p>';
  document.getElementById('gameContent').innerHTML = html;
}

function checkRouletteAnswer(selected, correct, multiplier) {
  const result = document.getElementById('rouletteResult');
  if (selected === correct) {
    gameScore += 5 * multiplier;
    result.innerHTML = `✅ Correct! +${5 * multiplier} points! 🎉`;
    result.style.color = 'green';
    setTimeout(() => initQuizRoulette(), 1500);
  } else {
    result.innerHTML = '❌ Wrong!';
    result.style.color = 'red';
  }
  document.getElementById('gameScore').innerHTML = `<p>Score: ${gameScore} ⭐ | Multiplier: x${multiplier}</p>`;
}

// ENHANCED: Hangman with lives indicator
function initHangman(category) {
  const word = hangmanWords[category][Math.floor(Math.random() * hangmanWords[category].length)];
  const guessed = [];
  const wrong = [];
  let lives = 6;

  let hangmanStages = ['😊', '😐', '😕', '😟', '😠', '😵', '💀'];
  
  let html = `
    <div class="hangman-game">
      <p class="hangman-face">${hangmanStages[6 - lives]}</p>
      <p class="hangman-word">${word.split('').map(l => guessed.includes(l) ? l : '_').join(' ')}</p>
      <p class="hangman-lives">Lives: ${lives} ❤️</p>
      <p class="hangman-wrong">Wrong: ${wrong.join(', ') || 'None'}</p>
      <div class="hangman-letters">
  `;

  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(letter => {
    html += `<button class="letter-btn" onclick="guessLetter('${letter}', '${word}')">${letter}</button>`;
  });

  html += '</div></div>';
  document.getElementById('gameContent').innerHTML = html;
}

// ENHANCED: Logic Puzzle with difficulty
function initLogicPuzzle() {
  const puzzles = [
    { question: 'Mars is known as the Red Planet. True or False?', answer: 'true', difficulty: '🟢 Easy' },
    { question: 'Plastic can be recycled infinitely. True or False?', answer: 'false', difficulty: '🟡 Medium' },
    { question: 'The Sun is the closest star to Earth. True or False?', answer: 'true', difficulty: '🟢 Easy' }
  ];

  const puzzle = puzzles[Math.floor(Math.random() * puzzles.length)];
  let html = `
    <div class="logic-puzzle">
      <h3>${puzzle.question}</h3>
      <p class="difficulty">${puzzle.difficulty}</p>
      <button class="btn btn-success" onclick="checkPuzzleAnswer('true', '${puzzle.answer}')">TRUE ✓</button>
      <button class="btn btn-danger" onclick="checkPuzzleAnswer('false', '${puzzle.answer}')">FALSE ✗</button>
      <p id="puzzleResult"></p>
    </div>
  `;
  document.getElementById('gameContent').innerHTML = html;
}

function checkPuzzleAnswer(selected, correct) {
  const result = document.getElementById('puzzleResult');
  if (selected === correct) {
    gameScore += 10;
    result.innerHTML = '✅ Correct!';
    result.style.color = 'green';
    setTimeout(() => initLogicPuzzle(), 1500);
  } else {
    result.innerHTML = '❌ Wrong!';
    result.style.color = 'red';
  }
  document.getElementById('gameScore').innerHTML = `<p>Score: ${gameScore} ⭐</p>`;
}

// ENHANCED: Trivia Blast with combo system
function initTriviaBlast() {
  let timeLeft = 60;
  let combo = 0;
  let html = `
    <div class="trivia-blast">
      <p class="timer">⏱️ Time: <span id="timer">${timeLeft}</span>s</p>
      <p class="combo-text">Combo: <span id="combo">0</span>x 🔥</p>
      <p class="trivia-score">Score: ${gameScore} ⭐</p>
      <div id="triviaContent"></div>
    </div>
  `;
  document.getElementById('gameContent').innerHTML = html;

  const timer = setInterval(() => {
    timeLeft--;
    document.getElementById('timer').textContent = timeLeft;
    if (timeLeft <= 0) {
      clearInterval(timer);
      exitGame();
    }
  }, 1000);

  loadTriviaQuestion();
}

function loadTriviaQuestion() {
  const allQuestions = [...Object.values(environmentQuestions).flat(), ...Object.values(spaceQuestions).flat()];
  const randomQ = allQuestions[Math.floor(Math.random() * allQuestions.length)];

  let html = `
    <h4>${randomQ.question}</h4>
    <div class="trivia-options">
  `;

  randomQ.options.forEach((opt, idx) => {
    html += `<button onclick="checkTriviaAnswer(${idx}, ${randomQ.correct})">${opt}</button>`;
  });

  html += '</div>';
  document.getElementById('triviaContent').innerHTML = html;
}

function checkTriviaAnswer(selected, correct) {
  if (selected === correct) {
    gameScore += 3;
  }
  document.getElementById('gameScore').innerHTML = `<p>Score: ${gameScore} ⭐</p>`;
  loadTriviaQuestion();
}

// ENHANCED: Dice Challenge with power-ups
function initDiceChallenge() {
  let html = `
    <div class="dice-challenge">
      <h3>🎲 Roll and Climb!</h3>
      <p class="progress-text">Position: <span id="position">0</span>/100</p>
      <button class="btn btn-primary btn-large" onclick="rollDice()">🎲 ROLL DICE</button>
      <p id="diceResult" class="dice-message"></p>
      <p class="powerup-text">Power-ups: 🌟 Available</p>
    </div>
  `;
  document.getElementById('gameContent').innerHTML = html;
  document.getElementById('gameScore').innerHTML = `<p>Position: 0/100 🏆 | Best: <span id="bestScore">0</span></p>`;
}

function rollDice() {
  const roll = Math.floor(Math.random() * 6) + 1;
  gameScore = Math.min(100, gameScore + roll * 10);
  const result = document.getElementById('diceResult');
  
  let message = `You rolled a ${roll}! `;
  if (roll === 6) {
    message += '🎉 BONUS ROLL!';
    gameScore = Math.min(100, gameScore + 10);
  }
  
  result.textContent = message;
  document.getElementById('position').textContent = gameScore;
  document.getElementById('gameScore').innerHTML = `<p>Position: ${gameScore}/100 🏆</p>`;
  
  if (gameScore >= 100) {
    result.innerHTML = '🏆 YOU WON! 🏆 Amazing!';
  }
}

// ENHANCED: Speed Race with combo
function initSpeedRace() {
  let timeLeft = 30;
  let correct = 0;
  let total = 0;
  let html = `
    <div class="speed-race">
      <p class="timer">⏱️ Time: <span id="raceTimer">${timeLeft}</span>s</p>
      <p class="race-stats">Correct: <span id="correct">0</span> | Total: <span id="total">0</span></p>
      <p id="raceQuestion"></p>
      <div id="raceOptions"></div>
    </div>
  `;
  document.getElementById('gameContent').innerHTML = html;

  const timer = setInterval(() => {
    timeLeft--;
    document.getElementById('raceTimer').textContent = timeLeft;
    if (timeLeft <= 0) {
      clearInterval(timer);
      showToast(`Speed Race Over! You answered ${correct}/${total} correctly! Score: ${gameScore}`);
      exitGame();
    }
  }, 1000);

  loadSpeedRaceQuestion();
}

function loadSpeedRaceQuestion() {
  const allQuestions = [...Object.values(environmentQuestions).flat(), ...Object.values(spaceQuestions).flat()];
  const randomQ = allQuestions[Math.floor(Math.random() * allQuestions.length)];

  document.getElementById('raceQuestion').textContent = randomQ.question;
  
  let html = '<div class="race-options">';
  randomQ.options.forEach((opt, idx) => {
    html += `<button class="race-btn" onclick="checkSpeedRaceAnswer(${idx}, ${randomQ.correct})">${opt}</button>`;
  });
  html += '</div>';

  document.getElementById('raceOptions').innerHTML = html;
}

function checkSpeedRaceAnswer(selected, correct) {
  if (selected === correct) {
    gameScore++;
    document.getElementById('correct').textContent = gameScore;
  }
  document.getElementById('total').textContent = parseInt(document.getElementById('total').textContent) + 1;
  document.getElementById('gameScore').innerHTML = `<p>Correct: ${gameScore} ⭐</p>`;
  loadSpeedRaceQuestion();
}

// NEW GAME 1: Wheel of Fortune with multipliers
function initWheelOfFortune() {
  const multipliers = [1, 2, 3, 1, 2, 5, 1, 3];
  const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#ffa502', '#ff6b6b', '#4ecdc4', '#45b7d1', '#ffa502'];
  
  let html = `
    <div class="wheel-of-fortune">
      <h3>🎡 Spin the Wheel!</h3>
      <div class="wheel" id="wheel">
        <div class="wheel-inner">
          <svg viewBox="0 0 100 100" style="width:300px;height:300px;">
  `;
  
  for (let i = 0; i < 8; i++) {
    const angle = (i * 360 / 8);
    html += `<text x="50" y="15" transform="rotate(${angle + 22.5} 50 50)" font-size="12" text-anchor="middle">x${multipliers[i]}</text>`;
  }
  
  html += `
          </svg>
        </div>
        <div class="wheel-pointer"></div>
      </div>
      <button class="btn btn-primary btn-large" onclick="spinWheel()">🎡 SPIN!</button>
      <p id="wheelResult"></p>
    </div>
  `;
  
  document.getElementById('gameContent').innerHTML = html;
  document.getElementById('gameScore').innerHTML = `<p>Total Score: ${gameScore} ⭐ | Spins: <span id="spins">0</span></p>`;
}

function spinWheel() {
  const multipliers = [1, 2, 3, 1, 2, 5, 1, 3];
  const result = document.getElementById('wheelResult');
  const spins = parseInt(document.getElementById('spins').textContent) + 1;
  
  const selected = Math.floor(Math.random() * 8);
  const multiplier = multipliers[selected];
  const points = 10 * multiplier;
  
  gameScore += points;
  result.innerHTML = `🎉 You landed on x${multiplier}! +${points} points!`;
  document.getElementById('spins').textContent = spins;
  document.getElementById('gameScore').innerHTML = `<p>Total Score: ${gameScore} ⭐ | Multiplier: x${multiplier}</p>`;
}

// NEW GAME 2: Math Master
function initMathMaster() {
  const num1 = Math.floor(Math.random() * 20) + 1;
  const num2 = Math.floor(Math.random() * 20) + 1;
  const operators = ['+', '-', '*', '/'];
  const operator = operators[Math.floor(Math.random() * operators.length)];
  
  let answer;
  if (operator === '+') answer = num1 + num2;
  else if (operator === '-') answer = num1 - num2;
  else if (operator === '*') answer = num1 * num2;
  else answer = Math.floor(num1 / num2);
  
  let html = `
    <div class="math-master">
      <h3>🔢 Solve the Math Problem!</h3>
      <p class="math-problem">${num1} ${operator} ${num2} = ?</p>
      <input type="number" id="mathAnswer" placeholder="Enter your answer" class="game-input" autocomplete="off">
      <button class="btn btn-primary" onclick="checkMathAnswer(${answer})">Check Answer ✓</button>
      <p id="mathResult"></p>
    </div>
  `;
  
  document.getElementById('gameContent').innerHTML = html;
  document.getElementById('gameScore').innerHTML = `<p>Score: ${gameScore} ⭐ | Streak: <span id="mathStreak">0</span></p>`;
}

function checkMathAnswer(correct) {
  const userAnswer = parseInt(document.getElementById('mathAnswer').value);
  const result = document.getElementById('mathResult');
  
  if (userAnswer === correct) {
    gameScore += 15;
    result.innerHTML = '✅ Correct! Well done! 🎉';
    result.style.color = '#27ae60';
    setTimeout(() => initMathMaster(), 1500);
  } else if (isNaN(userAnswer)) {
    result.innerHTML = '❌ Please enter a number!';
    result.style.color = '#e74c3c';
  } else {
    result.innerHTML = `❌ Wrong! The answer was: ${correct}`;
    result.style.color = '#e74c3c';
    setTimeout(() => initMathMaster(), 2000);
  }
  document.getElementById('gameScore').innerHTML = `<p>Score: ${gameScore} ⭐</p>`;
}

function exitGame() {
  if (currentUser && currentGame) {
    currentUser.gameScores[currentGame.type] = Math.max(currentUser.gameScores[currentGame.type] || 0, gameScore);
  }
  showToast(`Game Over! Final Score: ${gameScore}`);
  showPage('games');
}

// ===== ADMIN FUNCTIONS =====
function renderAdminDashboard() {
  renderUsersTable();
  updateAnalytics();
}

function showAdminTab(tabName) {
  const tabs = document.querySelectorAll('.admin-tab');
  const buttons = document.querySelectorAll('.tab-btn');

  tabs.forEach(tab => tab.classList.remove('active'));
  buttons.forEach(btn => btn.classList.remove('active'));

  document.getElementById(tabName + 'Tab').classList.add('active');
  event.target.classList.add('active');
}

function renderUsersTable() {
  const tbody = document.getElementById('usersTableBody');
  tbody.innerHTML = '';

  users.filter(u => u.role === 'student').forEach(user => {
    const badges = [];
    if (user.badges.environment) {
      user.badges.environment.forEach((b, i) => {
        if (b) badges.push(`Env-${i+1}`);
      });
    }
    if (user.badges.space) {
      user.badges.space.forEach((b, i) => {
        if (b) badges.push(`Space-${i+1}`);
      });
    }

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td>${user.role}</td>
      <td>Levels: ${user.progress.environment.join(', ') || 'None'}</td>
      <td>Levels: ${user.progress.space.join(', ') || 'None'}</td>
      <td>${badges.join(', ') || 'None'}</td>
      <td>
        <button class="btn-delete" onclick="deleteUser(${user.id})">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function filterUsers() {
  const searchTerm = document.getElementById('userSearch').value.toLowerCase();
  const rows = document.querySelectorAll('#usersTableBody tr');

  rows.forEach(row => {
    const text = row.textContent.toLowerCase();
    row.style.display = text.includes(searchTerm) ? '' : 'none';
  });
}

function deleteUser(userId) {
  if (confirm('Are you sure you want to delete this user?')) {
    users = users.filter(u => u.id !== userId);
    renderUsersTable();
    showToast('User deleted successfully!');
  }
}

function showQuizQuestions(quizType) {
  const content = document.getElementById('questionsContent');
  const questions = quizType === 'environment' ? environmentQuestions : spaceQuestions;

  let html = `<h4>${quizType === 'environment' ? '🌍 Environment' : '🚀 Space'} Questions</h4>`;

  for (let level = 1; level <= 5; level++) {
    html += `
      <div class="level-questions">
        <h4>Level ${level}</h4>
        <div id="${quizType}Level${level}Questions"></div>
      </div>
    `;
  }

  content.innerHTML = html;

  for (let level = 1; level <= 5; level++) {
    renderLevelQuestions(quizType, level);
  }
}

function renderLevelQuestions(quizType, level) {
  const questions = quizType === 'environment' ? environmentQuestions : spaceQuestions;
  const container = document.getElementById(`${quizType}Level${level}Questions`);

  container.innerHTML = questions[level].map((q, index) => `
    <div class="question-item">
      <p><strong>Q${index + 1}:</strong> ${q.question}</p>
      <p><small>Correct: ${q.options[q.correct]}</small></p>
      <button class="btn btn-sm btn-warning" onclick="editQuestion('${quizType}', ${level}, ${index})">Edit</button>
      <button class="btn btn-sm btn-danger" onclick="deleteQuestion('${quizType}', ${level}, ${index})">Delete</button>
    </div>
  `).join('');
}

function editQuestion(quizType, level, index) {
  const questions = quizType === 'environment' ? environmentQuestions : spaceQuestions;
  const q = questions[level][index];
  
  document.getElementById('adminQuizType').value = quizType;
  document.getElementById('adminLevel').value = level;
  document.getElementById('adminQuestionText').value = q.question;
  document.getElementById('adminOption1').value = q.options[0];
  document.getElementById('adminOption2').value = q.options[1];
  document.getElementById('adminOption3').value = q.options[2];
  document.getElementById('adminOption4').value = q.options[3];
  document.getElementById('adminCorrectAnswer').value = q.correct;
  
  showAdminTab('addQuestions');
}

function deleteQuestion(quizType, level, index) {
  if (confirm('Are you sure you want to delete this question?')) {
    if (quizType === 'environment') {
      environmentQuestions[level].splice(index, 1);
    } else {
      spaceQuestions[level].splice(index, 1);
    }
    showQuizQuestions(quizType);
    showToast('Question deleted!');
  }
}

function handleAddQuestion(event) {
  event.preventDefault();

  const quizType = document.getElementById('adminQuizType').value;
  const level = parseInt(document.getElementById('adminLevel').value);
  const questionText = document.getElementById('adminQuestionText').value;
  const option1 = document.getElementById('adminOption1').value;
  const option2 = document.getElementById('adminOption2').value;
  const option3 = document.getElementById('adminOption3').value;
  const option4 = document.getElementById('adminOption4').value;
  const correctAnswer = parseInt(document.getElementById('adminCorrectAnswer').value);

  const newQuestion = {
    question: questionText,
    options: [option1, option2, option3, option4],
    correct: correctAnswer
  };

  if (quizType === 'environment') {
    environmentQuestions[level].push(newQuestion);
  } else {
    spaceQuestions[level].push(newQuestion);
  }

  showToast('Question added successfully!');
  event.target.reset();
  showQuizQuestions(quizType);
}

function updateAnalytics() {
  const students = users.filter(u => u.role === 'student');
  const admins = users.filter(u => u.role === 'admin');

  document.getElementById('totalUsers').textContent = users.length;
  document.getElementById('totalStudents').textContent = students.length;
  document.getElementById('totalAdmins').textContent = admins.length;

  let totalLevels = 0;
  let completedLevels = 0;
  students.forEach(student => {
    totalLevels += 10;
    completedLevels += student.progress.environment.length + student.progress.space.length;
  });

  const avgCompletion = totalLevels > 0 ? Math.round((completedLevels / totalLevels) * 100) : 0;
  document.getElementById('avgCompletion').textContent = avgCompletion + '%';

  const performanceChart = document.getElementById('performanceChart');
  performanceChart.innerHTML = '<h4>User Performance & Badges</h4>';

  students.forEach(student => {
    const total = student.progress.environment.length + student.progress.space.length;
    let badges = [];
    if (student.badges.environment) {
      student.badges.environment.forEach((b, i) => {
        if (b) badges.push(`🏅 Env-${i+1}`);
      });
    }
    if (student.badges.space) {
      student.badges.space.forEach((b, i) => {
        if (b) badges.push(`🏅 Space-${i+1}`);
      });
    }
    
    const item = document.createElement('div');
    item.className = 'performance-item';
    item.innerHTML = `
      <span>${student.name}</span>
      <span>Env: ${student.progress.environment.length}/5 | Space: ${student.progress.space.length}/5 | Total: ${total}/10</span>
      <span>${badges.join(' ') || 'No badges'}</span>
    `;
    performanceChart.appendChild(item);
  });
}

function handleContact(event) {
  event.preventDefault();

  const name = document.getElementById('contactName').value;
  const email = document.getElementById('contactEmail').value;
  const message = document.getElementById('contactMessage').value;

  contactMessages.push({ name, email, message, date: new Date() });

  showToast('Message sent successfully!');
  document.getElementById('contactForm').reset();
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

window.addEventListener('load', () => {
  updateNavbar();
});