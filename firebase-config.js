// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyC7XZ6X6X6X6X6X6X6X6X6X6X6X6X6X6X6X6X6",
    authDomain: "foodexpress-delivery.firebaseapp.com",
    projectId: "foodexpress-delivery",
    storageBucket: "foodexpress-delivery.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abcdef1234567890abcdef"
};

// Initialize Firebase
if (typeof firebase !== 'undefined') {
    firebase.initializeApp(firebaseConfig);
    
    // Initialize services
    const auth = firebase.auth();
    const db = firebase.firestore();
    
    // Firebase Authentication State Observer
    auth.onAuthStateChanged((user) => {
        if (user) {
            // User is signed in
            console.log('User logged in:', user.email);
            localStorage.setItem('currentUser', JSON.stringify({
                uid: user.uid,
                email: user.email,
                displayName: user.displayName
            }));
        } else {
            // User is signed out
            localStorage.removeItem('currentUser');
        }
    });
    
    // Export Firebase services for use in other files
    window.firebaseAuth = auth;
    window.firestoreDB = db;
} else {
    console.warn('Firebase SDK not loaded. Using localStorage fallback.');
}
