import * as SecureStore from 'expo-secure-store';

import {
  createPolicyConsent,
  hasAcceptedPolicy,
} from '@aivo/i18n/policy';

const POLICY_CONSENT_KEY = 'aivo.policy.consent';

export async function getPolicyConsent(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(POLICY_CONSENT_KEY);
  } catch {
    return null;
  }
}

export async function storePolicyConsent(): Promise<void> {
  await SecureStore.setItemAsync(POLICY_CONSENT_KEY, createPolicyConsent());
}

export { hasAcceptedPolicy };
