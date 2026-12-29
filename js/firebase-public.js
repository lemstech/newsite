/**
 * Lems Technologies — Public Site Firebase Reader
 * Reads published blog posts from Firestore (publicContent/blogPosts)
 * so updates made in /partners reflect live for all visitors on / and /insights.
 */
(function () {
  const firebaseConfig = {
    apiKey: "AIzaSyCGDW7OeXdv0YX-Ngnb-X33hG3wqBDyRew",
    authDomain: "lems-technologies.firebaseapp.com",
    projectId: "lems-technologies",
    storageBucket: "lems-technologies.firebasestorage.app",
    messagingSenderId: "756697496846",
    appId: "1:756697496846:web:da3cf9fff9671d8d41ab5f",
    measurementId: "G-75RKMBQVPX"
  };

  if (typeof firebase === "undefined") return;
  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    window.LemsConfig = {
      isLive: true,
      db: firebase.firestore()
    };
  } catch (err) {
    console.warn("[Lems Public Firebase] Init note:", err.message);
  }
})();
