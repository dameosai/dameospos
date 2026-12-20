import WebShell from "@/components/web/WebShell";

export const metadata = {
  title: "DameosBites Pakistan — Order Hot & Crispy Food Online",
  description: "Explore burgers, crispy chicken buckets, wraps, fries, and value deals delivered fresh across Pakistan.",
};

export default function WebLayout({ children }) {
  return <WebShell>{children}</WebShell>;
}
