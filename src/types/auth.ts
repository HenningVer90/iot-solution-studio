export type AuthUser = {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  plan: "free" | "builder" | "consultant";
};

export type AuthFormMode = "login" | "signup";
