"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import type { AuthTokenResponse, RegisterFormFields } from "@/interface/auth";

/** Base URL for all Escuela JS REST API requests. */
const API_BASE_URL = "https://api.escuelajs.co/api/v1";

/**
 * Regex that enforces an alphanumeric-only password constraint.
 * Matches strings containing only ASCII letters (a–z, A–Z) and digits (0–9).
 */
const ALPHANUMERIC_PASSWORD = /^[A-Za-z0-9]+$/;

/** Submit event type derived from the form element props. */
type FormSubmitEvent = Parameters<NonNullable<ComponentProps<"form">["onSubmit"]>>[0];

/**
 * Returns a string value from a form data entry.
 *
 * @param formData - Submitted form data collection.
 * @param key - Name of the form field to read.
 * @param trimValue - Whether the returned string should be trimmed.
 * @returns The string field value, or an empty string for missing/file values.
 */
function getFormFieldValue(formData: FormData, key: string, trimValue = false): string {
	const value = formData.get(key);

	if (typeof value !== "string") {
		return "";
	}

	return trimValue ? value.trim() : value;
}

/**
 * Registration page component.
 *
 * Renders a sign-up form that creates a new user account via the Escuela JS
 * API, immediately logs in with the new credentials, and stores the returned
 * tokens together with basic profile data in `localStorage`.
 * The user is then redirected to the locale home page.
 *
 * @returns The full-page registration form UI.
 */
export default function RegisterPage() {
	const t = useTranslations("auth.register");
	const locale = useLocale();
	const router = useRouter();
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState("");

	/**
	 * Handles registration form submission.
	 *
	 * Validates the password format and confirmation match client-side,
	 * then calls `POST /users/` to create the account followed by
	 * `POST /auth/login` to obtain tokens. Stores tokens and profile
	 * data in `localStorage` before navigating to the locale root.
	 *
	 * @param event - The native form submit event.
	 */
	async function handleSubmit(event: FormSubmitEvent) {
		event.preventDefault();
		setError("");
		setIsSubmitting(true);

		const formData = new FormData(event.currentTarget);
		const formValues: RegisterFormFields = {
			firstName: getFormFieldValue(formData, "firstName", true),
			lastName: getFormFieldValue(formData, "lastName", true),
			email: getFormFieldValue(formData, "email", true),
			password: getFormFieldValue(formData, "password"),
			confirmPassword: getFormFieldValue(formData, "confirmPassword"),
			address: getFormFieldValue(formData, "address", true),
		};

		if (!ALPHANUMERIC_PASSWORD.test(formValues.password)) {
			setError(t("passwordFormat"));
			setIsSubmitting(false);
			return;
		}

		if (formValues.password !== formValues.confirmPassword) {
			setError(t("passwordMismatch"));
			setIsSubmitting(false);
			return;
		}

		try {
			const createUserResponse = await fetch(`${API_BASE_URL}/users/`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					name: `${formValues.firstName} ${formValues.lastName}`.trim(),
					email: formValues.email,
					password: formValues.password,
					avatar: `https://i.pravatar.cc/150?u=${encodeURIComponent(formValues.email)}`,
				}),
			});

			if (!createUserResponse.ok) {
				setError(t("apiError"));
				setIsSubmitting(false);
				return;
			}

			const loginResponse = await fetch(`${API_BASE_URL}/auth/login`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ email: formValues.email, password: formValues.password }),
			});

			if (!loginResponse.ok) {
				setError(t("apiError"));
				setIsSubmitting(false);
				return;
			}

			const data = (await loginResponse.json()) as AuthTokenResponse;

			if (!data.access_token) {
				setError(t("apiError"));
				setIsSubmitting(false);
				return;
			}

			localStorage.setItem("auth_access_token", data.access_token);
			if (data.refresh_token) {
				localStorage.setItem("auth_refresh_token", data.refresh_token);
			}
			localStorage.setItem("auth_user_email", formValues.email);
			localStorage.setItem("auth_user_name", `${formValues.firstName} ${formValues.lastName}`.trim());
			localStorage.setItem("auth_user_address", formValues.address);

			router.push(`/${locale}`);
		} catch {
			setError(t("apiError"));
			setIsSubmitting(false);
		}
	}

	return (
		<main className="min-h-screen bg-gradient-to-br from-slate-100 via-cyan-50 to-sky-100 px-6 py-12">
			<section className="mx-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
				<div className="mb-8 text-center">
					<p className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-700">
						{t("label")}
					</p>
					<h1 className="mt-2 text-3xl font-black text-slate-900">{t("title")}</h1>
					<p className="mt-2 text-sm text-slate-600">{t("subtitle")}</p>
				</div>

				<form className="space-y-5" onSubmit={handleSubmit}>
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div>
							<label htmlFor="firstName" className="mb-2 block text-sm font-medium text-slate-700">
								{t("firstNameLabel")}
							</label>
							<input
								id="firstName"
								name="firstName"
								type="text"
								placeholder={t("firstNamePlaceholder")}
								className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200"
								required
							/>
						</div>

						<div>
							<label htmlFor="lastName" className="mb-2 block text-sm font-medium text-slate-700">
								{t("lastNameLabel")}
							</label>
							<input
								id="lastName"
								name="lastName"
								type="text"
								placeholder={t("lastNamePlaceholder")}
								className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200"
								required
							/>
						</div>
					</div>

					<div>
						<label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
							{t("emailLabel")}
						</label>
						<input
							id="email"
							name="email"
							type="email"
							placeholder={t("emailPlaceholder")}
							className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200"
							required
						/>
					</div>

					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div>
							<label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
								{t("passwordLabel")}
							</label>
							<input
								id="password"
								name="password"
								type="password"
								placeholder={t("passwordPlaceholder")}
								pattern="[A-Za-z0-9]+"
								title={t("passwordRule")}
								className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200"
								required
							/>
							<p className="mt-2 text-xs text-slate-500">{t("passwordRule")}</p>
						</div>

						<div>
							<label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium text-slate-700">
								{t("confirmPasswordLabel")}
							</label>
							<input
								id="confirmPassword"
								name="confirmPassword"
								type="password"
								placeholder={t("confirmPasswordPlaceholder")}
								pattern="[A-Za-z0-9]+"
								title={t("passwordRule")}
								className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200"
								required
							/>
						</div>
					</div>

					<div>
						<label htmlFor="address" className="mb-2 block text-sm font-medium text-slate-700">
							{t("addressLabel")}
						</label>
						<textarea
							id="address"
							name="address"
							placeholder={t("addressPlaceholder")}
							rows={4}
							className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200"
							required
						/>
					</div>

					{error ? (
						<p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
							{error}
						</p>
					) : null}

					<button
						type="submit"
						disabled={isSubmitting}
						className="w-full rounded-xl bg-cyan-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-cyan-800"
					>
						{isSubmitting ? t("submitting") : t("submit")}
					</button>
				</form>

				<p className="mt-6 text-center text-sm text-slate-600">
					{t("alreadyAccount")} {" "}
					<Link href="../login" className="font-semibold text-cyan-700 transition hover:text-cyan-900">
						{t("signIn")}
					</Link>
				</p>
			</section>
		</main>
	);
}
