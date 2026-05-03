import { 
  createUserWithEmailAndPassword, 
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile,
  AuthError
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

const googleProvider = new GoogleAuthProvider();

export interface RegisterData {
  name: string;
  email: string;
  role: 'student' | 'teacher';
  password?: string;
  classLevel?: string;
}

/**
 * Maps Firebase Auth error codes to user-friendly messages.
 * Specifically handles 'auth/operation-not-allowed' for missing Console config.
 */
export const handleAuthError = (error: any): string => {
  const authError = error as AuthError;
  const message = authError.code;
  
  switch (message) {
    case 'auth/operation-not-allowed':
      return 'Sign-in provider not enabled. Please enable Email/Password or Google in your Firebase Console settings.';
    case 'auth/email-already-in-use':
      return 'This email is already registered. Please login instead.';
    case 'auth/invalid-email':
      return 'The email address is not valid.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 6 characters.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password.';
    case 'auth/network-request-failed':
      return 'Network error. Check your internet connection.';
    default:
      return 'An account error occurred. Please try again.';
  }
};

/**
 * Signs in a user using Google OAuth popup.
 * Ensure Google is enabled in Firebase Console -> Auth -> Sign-in Method.
 */
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    const userRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        name: user.displayName || 'Learner',
        email: user.email,
        role: 'student',
        completedLessons: [],
        createdAt: new Date().toISOString(),
        classLevel: null
      });
    }

    return user;
  } catch (error) {
    throw new Error(handleAuthError(error));
  }
};

/**
 * Handles the registration flow: Create user -> Update profile -> Store in Firestore
 */
export const registerUser = async (data: RegisterData & { password: string }) => {
  try {
    // 1. Create the user in Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(
      auth, 
      data.email, 
      data.password
    );
    const user = userCredential.user;

    // 2. Update display name
    await updateProfile(user, { displayName: data.name });

    // 3. Create the user document in Firestore
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      name: data.name,
      email: data.email,
      role: data.role,
      completedLessons: [],
      createdAt: new Date().toISOString(),
      classLevel: data.classLevel || null
    });

    return user;
  } catch (error) {
    throw new Error(handleAuthError(error));
  }
};
