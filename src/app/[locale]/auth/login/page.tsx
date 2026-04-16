"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import type { AuthTokenResponse, LoginFormFields } from "@/interface/auth";

/** Base URL for all Escuela JS REST API requests. */
const API_BASE_URL = "https://api.escuelajs.co/api/v1";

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
 * Login page component.
 *
 * Renders a sign-in form that authenticates the user against the Escuela JS
 * API. On success the access and refresh tokens are persisted to
 * `localStorage` and the user is redirected to the locale home page.
 *
 * @returns The full-page login form UI.
 */
export default function LoginPage() {
	const t = useTranslations("auth.login");
	const locale = useLocale();
	const router = useRouter();
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState("");

	/**
	 * Handles login form submission.
	 *
	 * Reads `email` and `password` from the form, posts them to the
	 * `/auth/login` endpoint, stores the returned tokens in `localStorage`,
	 * and navigates to the locale root on success.
	 *
	 * @param event - The native form submit event.
	 */
	async function handleSubmit(event: FormSubmitEvent) {
		event.preventDefault();
		setError("");
		setIsSubmitting(true);

		const formData = new FormData(event.currentTarget);
		const credentials: LoginFormFields = {
			email: getFormFieldValue(formData, "email", true),
			password: getFormFieldValue(formData, "password"),
		};

		try {
			const response = await fetch(`${API_BASE_URL}/auth/login`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(credentials),
			});

			if (!response.ok) {
				setError(t("invalidCredentials"));
				setIsSubmitting(false);
				return;
			}

			const data = (await response.json()) as AuthTokenResponse;

			if (!data.access_token) {
				setError(t("apiError"));
				setIsSubmitting(false);
				return;
			}

			localStorage.setItem("auth_access_token", data.access_token);
			if (data.refresh_token) {
				localStorage.setItem("auth_refresh_token", data.refresh_token);
			}
			localStorage.setItem("auth_user_email", credentials.email);
			router.push(`/${locale}`);
		} catch {
			setError(t("apiError"));
			setIsSubmitting(false);
		}
	}

	return (
		<main className="min-h-screen bg-gradient-to-br from-slate-100 via-cyan-50 to-sky-100 px-6 py-12">
			<section className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
				<div className="mb-8 text-center">
					<p className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-700">
						{t("label")}
					</p>
					<h1 className="mt-2 text-3xl font-black text-slate-900">{t("title")}</h1>
					<p className="mt-2 text-sm text-slate-600">{t("subtitle")}</p>
				</div>

				<form className="space-y-5" onSubmit={handleSubmit}>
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

					<div>
						<div className="mb-2 flex items-center justify-between gap-3">
							<label htmlFor="password" className="block text-sm font-medium text-slate-700">
								{t("passwordLabel")}
							</label>
							<Link
								href="#"
								className="text-xs font-semibold text-cyan-700 transition hover:text-cyan-900"
							>
								{t("forgotPassword")}
							</Link>
						</div>
						<input
							id="password"
							name="password"
							type="password"
							placeholder={t("passwordPlaceholder")}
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
					{t("noAccount")} {" "}
					<Link href="../register" className="font-semibold text-cyan-700 transition hover:text-cyan-900">
						{t("createAccount")}
					</Link>
				</p>
			</section>
		</main>
	);
}
