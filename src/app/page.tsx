"use client";

import { useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, ChevronDown, CircleHelp,
  ClipboardList, Command, Download, LayoutDashboard, Menu, Package,
  Search, Settings2, ShoppingBag, Sparkles, Users, Warehouse, X
} from "lucide-react";

type Product = { name: string; sku: string; category: string; stock: number; price: number; status: "Healthy" | "Low stock" | "Review" };

const products: Product[] = [
  { name: "AS Victory Alata Sap — Medium", sku: "8717163004973", category: "Body care", stock: 7, price: 35, status: "Low stock" },
  { name: "Extra Tone Garden Soap", sku: "8717163004972", category: "Bath & soap", stock: 5, price: 35, status: "Low stock" },
  { name: "Roberts Glycerine — Big", sku: "8717163004971", category: "Skincare", stock: 9, price: 25, status: "Low stock" },
  { name: "Tendrina Cream — Small", sku: "6181100530459", category: "Skincare", stock: 6, price: 20, status: "Review" },
  { name: "Tendrina Cream — Big", sku: "6181100530458", category: "Skincare", stock: 5, price: 30, status: "Review" }
];

const nav = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Inventory", icon: Warehouse },
  { label: "Products", icon: Package },
  { label: "Customers", icon: Users },
  { label: "Orders & sales", icon: ShoppingBag },
  { label: "Product intelligence", icon: Sparkles }
];

const money = (n: number) => new Intl.NumberFormat("en-GH", { style: "currency", currency: "GHS", maximumFractionDigits: 0 }).format(n);

export default function Home() {
  const [active, setActive] = useState("Overview");
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const filtered = useMemo(() => products.filter(p => [p.name, p.sku, p.category].join(" ").toLowerCase().includes(query.toLowerCase())), [query]);

  return (
    <main className="min-h-screen bg-canvas">
      <div className="flex min-h-screen">
        <aside className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-[#eee8e9] bg-white px-5 py-6 transition-transform lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="mb-10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-plum text-lg font-bold text-white">O</div>
              <div><p className="text-sm font-bold tracking-wide">OBAATAMPA</p><p className="text-[10px] uppercase tracking-[0.22em] text-[#9a8796]">Commerce</p></div>
            </div>
            <button onClick={() => setMobileOpen(false)} className="lg:hidden" aria-label="Close menu"><X size={18}/></button>
          </div>
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a99ba5]">Workspace</p>
          <nav className="space-y-1">
            {nav.map(item => {
              const Icon = item.icon;
              return <button key={item.label} onClick={() => { setActive(item.label); setMobileOpen(false); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${active === item.label ? "bg-[#f5edf3] font-semibold text-plum" : "text-[#786d78] hover:bg-[#faf7f9]"}`}><Icon size={17}/>{item.label}{item.label === "Inventory" && <span className="ml-auto rounded-full bg-[#f4e6e8] px-2 py-0.5 text-[10px] text-[#9c5966]">5</span>}</button>;
            })}
          </nav>
          <div className="mt-9 border-t border-[#f0ebee] pt-6">
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a99ba5]">Manage</p>
            <button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#786d78] hover:bg-[#faf7f9]"><ClipboardList size={17}/>Reports</button>
            <button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#786d78] hover:bg-[#faf7f9]"><Settings2 size={17}/>Integrations & settings</button>
          </div>
          <div className="mt-auto rounded-2xl bg-[#f8f3f6] p-4">
            <div className="mb-2 flex items-center gap-2 text-plum"><CircleHelp size={16}/><span className="text-xs font-semibold">Need a hand?</span></div>
            <p className="text-xs leading-5 text-[#887b86]">Your operations workspace is being prepared. Connect your systems to unlock live insights.</p>
            <span className="mt-3 inline-flex text-xs font-semibold text-plum">Support centre ↗</span>
          </div>
          <div className="mt-5 flex items-center gap-3 border-t border-[#f0ebee] pt-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eadde7] text-xs font-bold text-plum">OC</div>
            <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">Obaatampa Cosmetics</p><p className="text-[10px] text-[#a99ba5]">Owner workspace</p></div>
            <ChevronDown size={15} className="text-[#a99ba5]"/>
          </div>
        </aside>

        {mobileOpen && <button aria-label="Close navigation overlay" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#241b2b]/20 lg:hidden"/>}

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-[#eee8e9] bg-white/90 px-5 backdrop-blur-xl md:px-9">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileOpen(true)} className="lg:hidden" aria-label="Open menu"><Menu size={20}/></button>
              <div><p className="text-xs text-[#9b8e98]">Workspace / {active}</p><h1 className="text-lg font-semibold tracking-tight">{active}</h1></div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-xl border border-[#eee8e9] bg-[#fbfaf9] px-3 py-2 text-xs text-[#8f838d] sm:flex"><Command size={13}/> Quick search <kbd className="ml-3 rounded border border-[#e9e1e6] bg-white px-1.5 py-0.5 text-[10px]">⌘ K</kbd></div>
              <button className="relative rounded-xl border border-[#eee8e9] p-2.5 text-[#786d78]" aria-label="Notifications"><Bell size={17}/><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#bd8c62]"/></button>
              <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-plum text-xs font-semibold text-white sm:flex">O</div>
            </div>
          </header>

          <div className="mx-auto max-w-[1440px] px-5 py-8 md:px-9">
            <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#b08c79]">Wednesday, 3 December 2026</p><h2 className="text-2xl font-semibold tracking-tight text-ink md:text-[30px]">Good afternoon.</h2><p className="mt-1 text-sm text-[#938792]">Here’s what’s happening across your store.</p></div>
              <div className="flex flex-wrap gap-2"><button className="rounded-xl border border-[#e9e1e6] bg-white px-4 py-2.5 text-xs font-semibold text-[#6e5d6b]"><Download size={14} className="mr-2 inline"/>Export report</button><button onClick={() => setActive("Products")} className="rounded-xl bg-plum px-4 py-2.5 text-xs font-semibold text-white shadow-soft hover:bg-[#3d1d3a]">＋ Add product</button></div>
            </div>

            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#eadfcf] bg-[#fffaf2] p-4">
              <div className="mt-0.5 rounded-lg bg-[#f4eadb] p-2 text-[#9c7950]"><Activity size={16}/></div>
              <div className="min-w-0"><p className="text-sm font-semibold text-[#654f3d]">Initial setup — live data is not connected yet</p><p className="mt-1 text-xs leading-5 text-[#927e6b]">Your product workbook has been identified. The figures below are a small preview of imported records, not live POSNIC inventory. We’ll reconcile quantities before enabling live stock reporting.</p></div>
              <span className="ml-auto hidden shrink-0 rounded-full bg-[#f3e8d7] px-2.5 py-1 text-[10px] font-semibold text-[#94734d] sm:inline-flex">Setup in progress</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: "Catalogue records", value: "609", note: "Workbook rows identified", icon: Package, trend: "Import pending" },
                { label: "Stock to review", value: "—", note: "Awaiting POSNIC reconciliation", icon: Warehouse, trend: "Not live" },
                { label: "Sales today", value: "—", note: "Connect sales source to report", icon: ShoppingBag, trend: "Not connected" },
                { label: "Customer records", value: "—", note: "Customer data not imported", icon: Users, trend: "Not connected" }
              ].map((card) => { const Icon = card.icon; return <div key={card.label} className="rounded-2xl border border-[#eee8e9] bg-white p-5 shadow-soft"><div className="flex items-center justify-between"><span className="text-xs text-[#958994]">{card.label}</span><span className="rounded-xl bg-[#f8f3f6] p-2 text-plum"><Icon size={16}/></span></div><p className="mt-4 text-2xl font-semibold tracking-tight">{card.value}</p><p className="mt-1 text-[11px] text-[#9b8e98]">{card.note}</p><p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#ad8b72]">{card.trend}</p></div>; })}
            </div>

            <div className="mt-7 grid gap-6 xl:grid-cols-[1.55fr_1fr]">
              <div className="rounded-2xl border border-[#eee8e9] bg-white p-5 shadow-soft md:p-6">
                <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h3 className="text-sm font-semibold">Product snapshot</h3><p className="mt-1 text-xs text-[#9b8e98]">Sample records from the product workbook</p></div><div className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a99ba5]"/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search products or SKU" className="w-full rounded-xl border border-[#eee8e9] bg-[#fbfaf9] py-2.5 pl-9 pr-3 text-xs outline-none transition focus:border-[#b994ae] sm:w-[220px]"/></div></div>
                <div className="overflow-x-auto"><table className="w-full min-w-[540px] text-left"><thead><tr className="border-b border-[#f0ebee] text-[10px] uppercase tracking-[0.12em] text-[#a99ba5]"><th className="pb-3 font-semibold">Product</th><th className="pb-3 font-semibold">SKU / Barcode</th><th className="pb-3 font-semibold">Price</th><th className="pb-3 font-semibold">Snapshot qty</th><th className="pb-3 font-semibold">Review</th></tr></thead><tbody>{filtered.map(p => <tr key={p.sku} className="border-b border-[#f5f1f3] last:border-0"><td className="py-4 pr-3"><p className="text-xs font-semibold text-[#443744]">{p.name}</p><p className="mt-1 text-[10px] text-[#a99ba5]">{p.category}</p></td><td className="py-4 pr-3 font-mono text-[10px] text-[#8e808b]">{p.sku}</td><td className="py-4 pr-3 text-xs font-medium">{money(p.price)}</td><td className="py-4 pr-3 text-xs">{p.stock}</td><td className="py-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${p.status === "Low stock" ? "bg-[#fff1e7] text-[#a86f42]" : "bg-[#f7f1e5] text-[#987c42]"}`}>{p.status}</span></td></tr>)}</tbody></table>{filtered.length === 0 && <p className="py-8 text-center text-xs text-[#9b8e98]">No matching sample products.</p>}</div>
                <div className="mt-4 flex items-center justify-between border-t border-[#f0ebee] pt-4"><p className="text-[10px] text-[#a99ba5]">Showing {filtered.length} of 5 preview records</p><button onClick={() => setActive("Products")} className="text-xs font-semibold text-plum">Open catalogue ↗</button></div>
              </div>

              <div className="space-y-6">
                <div className="rounded-2xl bg-plum p-6 text-white shadow-soft"><div className="mb-5 flex items-center justify-between"><span className="text-xs font-semibold text-white/70">Next milestone</span><span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] text-white/80">01 / 04</span></div><div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10"><Package size={18}/></div><h3 className="text-lg font-semibold">Connect your product catalogue</h3><p className="mt-2 text-xs leading-5 text-white/65">Import and validate all 609 workbook records, then reconcile quantities with POSNIC.</p><div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/15"><div className="h-full w-[18%] rounded-full bg-[#d8bb8c]"/></div><p className="mt-2 text-[10px] text-white/55">Foundation started · catalogue validation pending</p></div>
                <div className="rounded-2xl border border-[#eee8e9] bg-white p-5 shadow-soft"><div className="mb-4 flex items-center justify-between"><h3 className="text-sm font-semibold">Attention needed</h3><span className="rounded-full bg-[#f8f3f6] px-2 py-1 text-[10px] text-plum">Preview</span></div><div className="space-y-4"><div className="flex items-start gap-3"><span className="mt-0.5 rounded-lg bg-[#fff1e7] p-2 text-[#ad794d]"><Warehouse size={14}/></span><div><p className="text-xs font-semibold">Stock quantities need checking</p><p className="mt-1 text-[10px] leading-4 text-[#9b8e98]">Workbook quantities are marked for verification against POSNIC.</p></div></div><div className="flex items-start gap-3"><span className="mt-0.5 rounded-lg bg-[#f8f3f6] p-2 text-plum"><Sparkles size={14}/></span><div><p className="text-xs font-semibold">Product details need verification</p><p className="mt-1 text-[10px] leading-4 text-[#9b8e98]">Ingredients and usage guidance will only be published when verified.</p></div></div><div className="flex items-start gap-3"><span className="mt-0.5 rounded-lg bg-[#eef3ee] p-2 text-[#64836b]"><ArrowUpRight size={14}/></span><div><p className="text-xs font-semibold">Integrations come next</p><p className="mt-1 text-[10px] leading-4 text-[#9b8e98]">POSNIC, customer channels and reporting will be connected in stages.</p></div></div></div></div>
              </div>
            </div>
            <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-[#ebe5e8] pt-5 text-[10px] text-[#aa9da7] sm:flex-row"><span>© 2026 Obaatampa Commerce · <a href="https://wa.me/233597397912?text=Hello%20Stilla%20Systems%2C%20I%27m%20interested%20in%20your%20services." target="_blank" rel="noopener noreferrer" className="font-semibold text-plum transition hover:underline">Built with Stilla Systems ↗</a></span><span>Secure workspace foundation · Setup in progress</span></footer>
          </div>
        </section>
      </div>
    </main>
  );
}
