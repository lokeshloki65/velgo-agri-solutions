// --- 1. Firebase Configuration ---
// உங்கள் Firebase ப்ராஜெக்ட் செட்டிங்ஸில் இருந்து இதை காப்பி செய்யவும்
const firebaseConfig = {
 apiKey: "AIzaSyAt2yWD-QvGLQsulAz7uwLyQ9e1v-jY5xM",
  authDomain: "murugesan-df96e.firebaseapp.com",
  projectId: "murugesan-df96e",
  storageBucket: "murugesan-df96e.firebasestorage.app",
  messagingSenderId: "63638703732",
  appId: "1:63638703732:web:4dadd6421d8b22c9a30b21",
  measurementId: "G-GNT9RH2901"
};

// Firebase-ஐ Initialize செய்யவும்
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();

// --- 2. Element References (DOM) ---
const authContainer = document.getElementById('auth-container');
const appContainer = document.getElementById('app-container');
const loginBtn = document.getElementById('login-btn');
const signupBtn = document.getElementById('signup-btn');
const logoutBtn = document.getElementById('logout-btn');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const userEmailDisplay = document.getElementById('user-email');
const authError = document.getElementById('auth-error');

const predictBtn = document.getElementById('predict-btn');
const tickerInput = document.getElementById('ticker-input');
const resultContainer = document.getElementById('result-container');
const loader = document.getElementById('loader');
const predictionResult = document.getElementById('prediction-result');
const appError = document.getElementById('app-error');

// Python Backend URL
const BACKEND_URL = "http://127.0.0.1:5000"; // உங்கள் Flask சர்வர் URL

// --- 3. Authentication Logic ---

// Login
loginBtn.addEventListener('click', () => {
    const email = emailInput.value;
    const password = passwordInput.value;
    auth.signInWithEmailAndPassword(email, password)
        .catch(error => {
            authError.textContent = error.message;
        });
});

// Signup
signupBtn.addEventListener('click', () => {
    const email = emailInput.value;
    const password = passwordInput.value;
    auth.createUserWithEmailAndPassword(email, password)
        .catch(error => {
            authError.textContent = error.message;
        });
});

// Logout
logoutBtn.addEventListener('click', () => {
    auth.signOut();
});

// Auth State Change (User logged in or out)
auth.onAuthStateChanged(user => {
    if (user) {
        // User logged in
        authContainer.classList.remove('active');
        appContainer.classList.add('active');
        userEmailDisplay.textContent = user.email;
        authError.textContent = "";
    } else {
        // User logged out
        authContainer.classList.add('active');
        appContainer.classList.remove('active');
        userEmailDisplay.textContent = "";
        // Clear old results
        resultContainer.classList.add('hidden');
        predictionResult.innerHTML = "";
        appError.textContent = "";
    }
});

// --- 4. Prediction Logic ---

predictBtn.addEventListener('click', async () => {
    const ticker = tickerInput.value.trim().toUpperCase();
    if (!ticker) {
        appError.textContent = "Please enter a stock ticker.";
        return;
    }

    // Reset UI
    appError.textContent = "";
    predictionResult.innerHTML = "";
    resultContainer.classList.remove('hidden');
    loader.classList.remove('hidden');

    try {
        // Get the current user's Firebase token for security
        const user = auth.currentUser;
        if (!user) {
            appError.textContent = "You are not logged in.";
            loader.classList.add('hidden');
            return;
        }
        
        const token = await user.getIdToken();

        // Call the Python Backend
        const response = await fetch(`${BACKEND_URL}/predict`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` // Send the token
            },
            body: JSON.stringify({ ticker: ticker })
        });

        loader.classList.add('hidden');

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Error: ${response.status}`);
        }

        const data = await response.json();
        
        // Display the result
        displayPrediction(data);

    } catch (error) {
        loader.classList.add('hidden');
        appError.textContent = error.message;
    }
});

function displayPrediction(data) {
    const trendClass = data.trend === 'up' ? 'trend-up' : 'trend-down';
    const trendIcon = data.trend === 'up' ? '▲' : '▼';

    predictionResult.innerHTML = `
        <h3 class="stock-title">${data.ticker}</h3>
        <p class="price-info">Current Price: <strong>$${data.current_price}</strong></p>
        <p class="prediction ${trendClass}">
            Predicted Price: <strong>$${data.predicted_price_tomorrow} ${trendIcon}</strong>
        </p>
    `;
}