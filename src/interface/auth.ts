/**
 * Response payload returned by the authentication API endpoints
 * (`/auth/login` and the implicit token returned after registration).
 *
 * Both tokens are optional because the API may omit them on partial
 * success states; always check for `access_token` before persisting.
 */
export interface AuthTokenResponse {
  /** JWT used to authenticate subsequent API requests. */
  access_token?: string;

  /** JWT used to silently refresh an expired `access_token`. */
  refresh_token?: string;
}

/**
 * Fields extracted from the login form before being sent to the API.
 */
export interface LoginFormFields {
  /** Registered e-mail address of the user. */
  email: string;

  /** Plain-text password entered by the user (never stored client-side). */
  password: string;
}

/**
 * Fields extracted from the registration form before being sent to the API.
 */
export interface RegisterFormFields {
  /** User's given name. */
  firstName: string;

  /** User's family name. */
  lastName: string;

  /** E-mail address that will be used as the login credential. */
  email: string;

  /** Chosen password (alphanumeric only). */
  password: string;

  /** Repeated password used to confirm the chosen password. */
  confirmPassword: string;

  /** Postal or physical address stored locally for the user profile. */
  address: string;
}
