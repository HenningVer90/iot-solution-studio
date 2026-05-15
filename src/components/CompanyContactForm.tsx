"use client";

import { FormEvent, useState } from "react";

type ContactFormState = {
  firstName: string;
  surname: string;
  company: string;
  contactDetails: string;
  projectNotes: string;
  website: string;
};

const initialState: ContactFormState = {
  firstName: "",
  surname: "",
  company: "",
  contactDetails: "",
  projectNotes: "",
  website: ""
};

export function CompanyContactForm() {
  const [form, setForm] = useState<ContactFormState>(initialState);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">(
    "idle"
  );
  const [message, setMessage] = useState("");

  function updateField(field: keyof ContactFormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const payload = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(payload.message || "Unable to send contact request.");
      }

      setForm(initialState);
      setStatus("success");
      setMessage(payload.message || "Thanks. Your details were sent successfully.");
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to send contact request. Please try again."
      );
    }
  }

  return (
    <form className="companyContactForm" onSubmit={handleSubmit}>
      <div className="companyContactGrid">
        <label>
          <span>Name</span>
          <input
            autoComplete="given-name"
            name="firstName"
            required
            value={form.firstName}
            onChange={(event) => updateField("firstName", event.target.value)}
          />
        </label>
        <label>
          <span>Surname</span>
          <input
            autoComplete="family-name"
            name="surname"
            required
            value={form.surname}
            onChange={(event) => updateField("surname", event.target.value)}
          />
        </label>
      </div>

      <label>
        <span>Company</span>
        <input
          autoComplete="organization"
          name="company"
          required
          value={form.company}
          onChange={(event) => updateField("company", event.target.value)}
        />
      </label>

      <label>
        <span>Contact details</span>
        <textarea
          name="contactDetails"
          placeholder="Email, phone number, or preferred contact method"
          required
          rows={3}
          value={form.contactDetails}
          onChange={(event) => updateField("contactDetails", event.target.value)}
        />
      </label>

      <label>
        <span>Project notes</span>
        <textarea
          name="projectNotes"
          placeholder="What monitoring problem are you looking at?"
          rows={4}
          value={form.projectNotes}
          onChange={(event) => updateField("projectNotes", event.target.value)}
        />
      </label>

      <label className="companyContactTrap" aria-hidden="true">
        <span>Website</span>
        <input
          autoComplete="off"
          name="website"
          tabIndex={-1}
          value={form.website}
          onChange={(event) => updateField("website", event.target.value)}
        />
      </label>

      <button type="submit" disabled={status === "submitting"}>
        {status === "submitting" ? "Sending..." : "Send Contact Request"}
      </button>

      {message ? (
        <p className={`companyContactStatus ${status === "error" ? "isError" : ""}`}>
          {message}
        </p>
      ) : null}
    </form>
  );
}
