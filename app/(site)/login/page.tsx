import type { Metadata } from "next";
import { LoginForm } from "@/components/site/login";

export const metadata: Metadata = { title: "Log in", description: "Log in to Plotline or start a free workspace." };

export default function Login() { return <LoginForm />; }
