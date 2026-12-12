"use client";
import { submit } from "../client";

import { useState } from "react";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  User,
  Building2,
  BookOpen,
} from "lucide-react";

export default function ContactContent() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "",
    subject: "",
    message: "",
  });
  const [sent, setSent] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.email.trim() || !form.message.trim())
      return;
    if (!(await submit("contact", form))) return;
    setSent(true);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left Column: Contact Information + Map */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">
              Contact information
            </h1>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              We help you find direction, remove friction, and keep your
              business moving forward—strategically and confidently.
            </p>
          </div>

          <ul className="space-y-4 text-sm text-gray-700">
            <li className="flex items-center gap-3.5">
              <Phone className="w-4 h-4 text-gray-700 shrink-0" />
              <a
                href="tel:+923000000000"
                className="hover:text-orange-600 transition-colors"
              >
                +92 300 000 0000
              </a>
            </li>
            <li className="flex items-center gap-3.5">
              <Mail className="w-4 h-4 text-gray-700 shrink-0" />
              <a
                href="mailto:support@dameosai.com"
                className="hover:text-orange-600 transition-colors"
              >
                support@dameosai.com
              </a>
            </li>
            <li className="flex items-center gap-3.5">
              <MapPin className="w-4 h-4 text-gray-700 shrink-0" />
              <span>Lahore, Pakistan</span>
            </li>
            <li className="flex items-center gap-3.5">
              <Clock className="w-4 h-4 text-gray-700 shrink-0" />
              <span>Monday – Friday, 9:00 AM – 6:00 PM (PKT)</span>
            </li>
          </ul>

          <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-xs bg-gray-100 h-60">
            <iframe
              title="DameosPOS Location Map"
              src="https://www.google.com/maps?q=Lahore,Pakistan&output=embed"
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        {/* Right Column: Send Us a Message */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">
              Send Us a Message
            </h2>
            <p className="text-sm sm:text-base text-gray-600">
              Fill up the form and our team will get back to you within 24
              hours.
            </p>
          </div>

          {sent ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 space-y-2">
              <h3 className="text-base font-bold text-emerald-900">
                Message Received
              </h3>
              <p className="text-sm text-emerald-800">
                Thank you, <strong>{form.firstName}</strong>. We have received
                your inquiry and will respond to <strong>{form.email}</strong>{" "}
                within 24 hours.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setForm({
                    firstName: "",
                    lastName: "",
                    email: "",
                    phone: "",
                    company: "",
                    subject: "",
                    message: "",
                  });
                }}
                className="mt-2 inline-block text-xs font-semibold text-emerald-700 hover:underline"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="firstName"
                    className="block text-xs font-semibold text-gray-700 mb-1.5"
                  >
                    First name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="firstName"
                      type="text"
                      required
                      value={form.firstName}
                      onChange={handleChange("firstName")}
                      placeholder="Enter first name"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="lastName"
                    className="block text-xs font-semibold text-gray-700 mb-1.5"
                  >
                    Last name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="lastName"
                      type="text"
                      value={form.lastName}
                      onChange={handleChange("lastName")}
                      placeholder="Enter last name"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-semibold text-gray-700 mb-1.5"
                  >
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={handleChange("email")}
                      placeholder="Enter email"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="block text-xs font-semibold text-gray-700 mb-1.5"
                  >
                    Phone
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange("phone")}
                      placeholder="Enter phone"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="company"
                    className="block text-xs font-semibold text-gray-700 mb-1.5"
                  >
                    Company Name
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="company"
                      type="text"
                      value={form.company}
                      onChange={handleChange("company")}
                      placeholder="Enter company name"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="subject"
                    className="block text-xs font-semibold text-gray-700 mb-1.5"
                  >
                    Subject
                  </label>
                  <div className="relative">
                    <BookOpen className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="subject"
                      type="text"
                      value={form.subject}
                      onChange={handleChange("subject")}
                      placeholder="Enter Subject"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="block text-xs font-semibold text-gray-700 mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={handleChange("message")}
                  placeholder="Type here . . ."
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-500"
                />
              </div>

              <button
                type="submit"
                className="px-7 py-3 rounded-xl bg-[#23272e] hover:bg-gray-900 text-white text-sm font-semibold transition-colors"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
