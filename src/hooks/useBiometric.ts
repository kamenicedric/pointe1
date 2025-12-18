import { useState, useCallback } from 'react';

interface BiometricState {
  isSupported: boolean;
  isEnrolled: boolean;
  isAuthenticating: boolean;
  error: string | null;
  failedAttempts: number;
  isLocked: boolean;
}

const MAX_ATTEMPTS = 3;
const LOCK_DURATION = 30000; // 30 seconds

export function useBiometric() {
  const [state, setState] = useState<BiometricState>({
    isSupported: typeof PublicKeyCredential !== 'undefined',
    isEnrolled: localStorage.getItem('biometric_enrolled') === 'true',
    isAuthenticating: false,
    error: null,
    failedAttempts: 0,
    isLocked: false,
  });

  const checkSupport = useCallback(async (): Promise<boolean> => {
    if (typeof PublicKeyCredential === 'undefined') {
      return false;
    }

    try {
      const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      setState(prev => ({ ...prev, isSupported: available }));
      return available;
    } catch {
      return false;
    }
  }, []);

  const enroll = useCallback(async (userId: string): Promise<boolean> => {
    if (!state.isSupported) {
      setState(prev => ({ ...prev, error: 'Authentification biométrique non supportée' }));
      return false;
    }

    try {
      setState(prev => ({ ...prev, isAuthenticating: true, error: null }));

      // Create credential for enrollment
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);

      const createOptions: PublicKeyCredentialCreationOptions = {
        challenge,
        rp: {
          name: 'PointageApp',
          id: window.location.hostname,
        },
        user: {
          id: new TextEncoder().encode(userId),
          name: userId,
          displayName: 'Utilisateur',
        },
        pubKeyCredParams: [
          { alg: -7, type: 'public-key' },
          { alg: -257, type: 'public-key' },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'preferred',
        },
        timeout: 60000,
        attestation: 'none',
      };

      const credential = await navigator.credentials.create({
        publicKey: createOptions,
      });

      if (credential) {
        // Store enrollment status locally (in production, send to server)
        localStorage.setItem('biometric_enrolled', 'true');
        localStorage.setItem('biometric_credential_id', credential.id);
        
        setState(prev => ({
          ...prev,
          isEnrolled: true,
          isAuthenticating: false,
          error: null,
        }));
        
        return true;
      }

      throw new Error('Échec de l\'enrôlement');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur d\'enrôlement';
      setState(prev => ({
        ...prev,
        isAuthenticating: false,
        error: message,
      }));
      return false;
    }
  }, [state.isSupported]);

  const authenticate = useCallback(async (): Promise<boolean> => {
    if (!state.isSupported) {
      setState(prev => ({ ...prev, error: 'Authentification biométrique non supportée' }));
      return false;
    }

    if (state.isLocked) {
      setState(prev => ({ ...prev, error: 'Compte verrouillé. Veuillez patienter.' }));
      return false;
    }

    if (!state.isEnrolled) {
      setState(prev => ({ ...prev, error: 'Veuillez d\'abord enregistrer votre empreinte' }));
      return false;
    }

    try {
      setState(prev => ({ ...prev, isAuthenticating: true, error: null }));

      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);

      const credentialId = localStorage.getItem('biometric_credential_id');
      
      const getOptions: PublicKeyCredentialRequestOptions = {
        challenge,
        timeout: 60000,
        userVerification: 'required',
        rpId: window.location.hostname,
        allowCredentials: credentialId ? [{
          type: 'public-key',
          id: Uint8Array.from(atob(credentialId), c => c.charCodeAt(0)),
        }] : undefined,
      };

      const assertion = await navigator.credentials.get({
        publicKey: getOptions,
      });

      if (assertion) {
        setState(prev => ({
          ...prev,
          isAuthenticating: false,
          error: null,
          failedAttempts: 0,
        }));
        return true;
      }

      throw new Error('Authentification échouée');
    } catch (err) {
      const newFailedAttempts = state.failedAttempts + 1;
      const shouldLock = newFailedAttempts >= MAX_ATTEMPTS;

      setState(prev => ({
        ...prev,
        isAuthenticating: false,
        error: shouldLock 
          ? 'Trop de tentatives. Compte verrouillé.'
          : `Échec de l'authentification (${newFailedAttempts}/${MAX_ATTEMPTS})`,
        failedAttempts: newFailedAttempts,
        isLocked: shouldLock,
      }));

      if (shouldLock) {
        setTimeout(() => {
          setState(prev => ({
            ...prev,
            isLocked: false,
            failedAttempts: 0,
            error: null,
          }));
        }, LOCK_DURATION);
      }

      return false;
    }
  }, [state.isSupported, state.isEnrolled, state.isLocked, state.failedAttempts]);

  const reset = useCallback(() => {
    localStorage.removeItem('biometric_enrolled');
    localStorage.removeItem('biometric_credential_id');
    setState(prev => ({
      ...prev,
      isEnrolled: false,
      failedAttempts: 0,
      isLocked: false,
      error: null,
    }));
  }, []);

  return {
    ...state,
    checkSupport,
    enroll,
    authenticate,
    reset,
  };
}
