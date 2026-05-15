import { NextResponse } from "next/server";

const contactRecipient = "vermaas.henning@gmail.com";
const maxLength = 2000;
const successStatuses = new Set([200, 201, 202, 204, 302, 303]);

type ContactRequest = {
  firstName?: unknown;
  surname?: unknown;
  company?: unknown;
  contactDetails?: unknown;
  projectNotes?: unknown;
  website?: unknown;
};

function clean(value: unknown) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function findEmail(value: string) {
  return value.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || "";
}

export async function POST(request: Request) {
  let payload: ContactRequest;

  try {
    payload = (await request.json()) as ContactRequest;
  } catch {
    return NextResponse.json(
      { message: "Please complete the contact form and try again." },
      { status: 400 }
    );
  }

  if (clean(payload.website)) {
    return NextResponse.json({ message: "Thanks. Your details were sent successfully." });
  }

  const firstName = clean(payload.firstName);
  const surname = clean(payload.surname);
  const company = clean(payload.company);
  const contactDetails = clean(payload.contactDetails);
  const projectNotes = clean(payload.projectNotes);
  const replyTo = findEmail(contactDetails);

  if (!firstName || !surname || !company || !contactDetails) {
    return NextResponse.json(
      { message: "Please add your name, surname, company, and contact details." },
      { status: 400 }
    );
  }

  const formData = new FormData();
  formData.append("name", `${firstName} ${surname}`);
  formData.append("email", replyTo || contactRecipient);
  formData.append("phone", contactDetails);
  formData.append("company", company);
  formData.append(
    "message",
    [
      `Name: ${firstName} ${surname}`,
      `Company: ${company}`,
      `Contact details: ${contactDetails}`,
      `Project notes: ${projectNotes || "Not provided"}`
    ].join("\n")
  );
  formData.append("_subject", `IoT Solution Studio contact: ${firstName} ${surname}`);
  if (replyTo) {
    formData.append("_replyto", replyTo);
  }

  try {
    const response = await fetch(`https://flowform.to/${contactRecipient}`, {
      method: "POST",
      body: formData,
      redirect: "manual"
    });

    if (!successStatuses.has(response.status)) {
      throw new Error(`Form forwarding failed with status ${response.status}`);
    }

    return NextResponse.json({
      message: "Thanks. Your details were sent to IoT Solution Studio."
    });
  } catch (error) {
    console.error("Contact form submission failed", error);
    return NextResponse.json(
      { message: "The form could not send right now. Please try again shortly." },
      { status: 502 }
    );
  }
}
