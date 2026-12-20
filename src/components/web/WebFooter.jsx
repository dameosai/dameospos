"use client";

import Link from "next/link";
import { Flame, Phone, Mail, MapPin } from "lucide-react";

export default function WebFooter() {
  return (
    <footer className="mt-auto bg-[#141416] text-neutral-300 border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#d62323] text-white flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
            <span className="text-lg font-extrabold text-white">
              Dameos<span className="text-[#d62323]">Bites</span>
            </span>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Hot, crispy, handcrafted comfort food delivered fast across Pakistan. Powered by DameosPOS.
          </p>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-bold text-white uppercase tracking-wider">Explore</h3>
          <ul className="space-y-2 text-neutral-400">
            <li><Link href="/web" className="hover:text-white transition">Home</Link></li>
            <li><Link href="/web/menu" className="hover:text-white transition">Full Menu</Link></li>
            <li><Link href="/web/deals" className="hover:text-white transition">Hot Deals</Link></li>
            <li><Link href="/web/stores" className="hover:text-white transition">Store Locator</Link></li>
            <li><Link href="/web/profile" className="hover:text-white transition">My Profile & Orders</Link></li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-bold text-white uppercase tracking-wider">Support</h3>
          <ul className="space-y-2 text-neutral-400">
            <li className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-[#d62323]" /> +92 42 111 326 367</li>
            <li className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-[#d62323]" /> support@dameosai.com</li>
            <li className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-[#d62323]" /> Lahore • Karachi • Islamabad</li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-bold text-white uppercase tracking-wider">Opening Hours</h3>
          <p className="text-neutral-400">Mon – Thu: 11:00 AM – 01:00 AM</p>
          <p className="text-neutral-400">Fri – Sun: 11:00 AM – 03:00 AM</p>
          <Link
            href="/web/menu"
            className="inline-flex mt-2 px-4 py-2 rounded-xl bg-[#d62323] hover:bg-[#b81b1b] text-white font-bold transition"
          >
            Order Now
          </Link>
        </div>
      </div>
      <div className="border-t border-neutral-800 py-4 text-center text-[11px] text-neutral-500">
        &copy; {new Date().getFullYear()} DameosBites Pakistan &bull; Powered by DameosPOS
      </div>
    </footer>
  );
}
