import { redirect } from "next/navigation";

export default function AuthIndexPage() {
  redirect("/cafe-demo/auth/login");
}
