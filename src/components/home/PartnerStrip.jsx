import { ShoppingCart, Utensils, CalendarDays, History, BarChart3 } from "lucide-react";

const MODULES = [
  { name: "POS Terminal", icon: ShoppingCart },
  { name: "Kitchen Display", icon: Utensils },
  { name: "Floor & Tables", icon: CalendarDays },
  { name: "Audit History", icon: History },
  { name: "Admin Analytics", icon: BarChart3 },
];

export default function PartnerStrip() {
  return (
    <section className="bg-white border-y border-gray-100 py-7">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6 items-center justify-items-center">
          {MODULES.map(({ name, icon: Icon }) => (
            <div
              key={name}
              className="flex items-center gap-2.5 text-gray-400 hover:text-gray-700 transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-sm font-semibold tracking-tight">{name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
