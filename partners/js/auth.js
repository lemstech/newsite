/**
 * Lems Technologies - Authentication Controller
 * Supports both Live Firebase Authentication and Serverless Zero-Config Mode
 */

class AuthController {
  constructor(store) {
    this.store = store;
  }

  async login(email, password) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    if (!cleanEmail || !cleanPass) {
      throw new Error('Please enter both your email and password.');
    }

    // 1. If Live Firebase Auth is connected:
    if (window.LemsConfig && window.LemsConfig.isLive && window.LemsConfig.auth) {
      try {
        const userCredential = await window.LemsConfig.auth.signInWithEmailAndPassword(cleanEmail, cleanPass);
        const fbUser = userCredential.user;
        const ADMIN_EMAIL = 'ile.achimugu@gmail.com';
        
        // Fetch role and details from Firestore users collection
        let userDoc = null;
        if (window.LemsConfig.db) {
          try {
            const docSnap = await window.LemsConfig.db.collection('users').doc(fbUser.uid).get();
            if (docSnap.exists) {
              userDoc = docSnap.data();
            }
          } catch (docErr) {
            console.warn('Firestore user profile lookup note:', docErr.message);
          }
        }

        const isAdminEmail = (fbUser.email || '').toLowerCase() === ADMIN_EMAIL;
        const user = {
          id: fbUser.uid,
          email: fbUser.email,
          name: (userDoc && userDoc.name) || fbUser.displayName || (isAdminEmail ? 'Lems Admin' : cleanEmail.split('@')[0]),
          role: isAdminEmail ? 'admin' : ((userDoc && userDoc.role) || 'partner'),
          equityShare: (userDoc && userDoc.equityShare) || 0
        };

        this.store.setCurrentUser(user);
        return user;
      } catch (err) {
        console.error('Firebase Auth error:', err);
        throw new Error(err.message || 'Authentication failed. Please verify your credentials.');
      }
    }

    // 2. High-Speed Local Serverless Mode (default zero-server setup)
    const user = this.store.data.users.find(
      u => u.email.toLowerCase() === cleanEmail && u.password === cleanPass
    );

    if (!user) {
      // Check if email exists with wrong password
      const emailMatch = this.store.data.users.find(u => u.email.toLowerCase() === cleanEmail);
      if (emailMatch) {
        throw new Error('Incorrect password. Please try again.');
      }
      throw new Error('No partner account found with this email. Please contact Lems Technologies administration.');
    }

    this.store.setCurrentUser(user);
    return user;
  }

  logout() {
    if (window.LemsConfig && window.LemsConfig.isLive && window.LemsConfig.auth) {
      window.LemsConfig.auth.signOut().catch(console.warn);
    }
    this.store.setCurrentUser(null);
  }

  getCurrentUser() {
    return this.store.currentUser;
  }

  isAuthenticated() {
    return Boolean(this.store.currentUser);
  }

  isAdmin() {
    return this.store.currentUser && this.store.currentUser.role === 'admin';
  }
}

window.lemsAuth = new AuthController(window.lemsStore);
