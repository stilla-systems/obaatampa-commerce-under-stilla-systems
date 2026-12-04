"use client";

import { useEffect, useMemo, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { Activity, Boxes, CircleHelp, LayoutDashboard, LogOut, Package, Search, Settings2, ShoppingBag, Users, Warehouse, X, Plus, RefreshCw, ClipboardList } from "lucide-react";

type Product = { id:string; product_name:string; variant_name:string|null; sku:string|null; barcode:string|null; unit:string; selling_price:number; reorder_level:number; data_status:string; inventory_balances?:{quantity:number}[] };
type Workspace = { id:string; business_name:string };
type Movement = { id:string; movement_type:string; quantity_change:number; notes:string|null; reference:string|null; created_at:string; products?:{product_name:string}|null };

const nav = [
  {label:"Overview",icon:LayoutDashboard},
  {label:"Inventory",icon:Warehouse},
  {label:"Products",icon:Package},
  {label:"Customers",icon:Users},
  {label:"Orders & sales",icon:ShoppingBag},
  {label:"Product intelligence",icon:Activity}
];

const money=(n:number)=>new Intl.NumberFormat("en-GH",{style:"currency",currency:"GHS",maximumFractionDigits:2}).format(n||0);

export default function Home(){
  const [session,setSession]=useState<any>(null);
  const [workspace,setWorkspace]=useState<Workspace|null>(null);
  const [products,setProducts]=useState<Product[]>([]);
  const [active,setActive]=useState("Overview");
  const [query,setQuery]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [authMode,setAuthMode]=useState<"signin"|"signup">("signin");
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [loading,setLoading]=useState(true);
  const [showAdd,setShowAdd]=useState(false);
  const [showAdjust,setShowAdjust]=useState(false);
  const [movements,setMovements]=useState<Movement[]>([]);
  const [adjustForm,setAdjustForm]=useState({product_id:"",quantity_change:"",movement_type:"adjustment",notes:""});
  const [form,setForm]=useState({product_name:"",sku:"",unit:"pcs",selling_price:"",quantity:"",reorder_level:""});
  const supabase=useMemo(()=>{try{return getSupabase()}catch{return null}},[]);

  useEffect(()=>{
    if(!supabase){setNotice("Database configuration is missing. Please check the deployment environment.");setLoading(false);return;}
    supabase.auth.getSession().then(({data})=>setSession(data.session));
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>setSession(next));
    return ()=>subscription.unsubscribe();
  },[supabase]);

  useEffect(()=>{
    if(!supabase||!session?.user){setWorkspace(null);setProducts([]);setLoading(false);return;}
    let cancelled=false;
    (async()=>{
      setLoading(true);setNotice("");
      const {data:members,error:memberError}=await supabase.from("workspace_members").select("workspace_id,workspaces(id,business_name)").eq("user_id",session.user.id).limit(1);
      if(cancelled)return;
      if(memberError){setNotice(memberError.message);setLoading(false);return;}
      let ws=(members?.[0] as any)?.workspaces as Workspace|undefined;
      if(!ws){
        const {data:created,error:createError}=await supabase.from("workspaces").insert({business_name:"Micko-Graco Enterprise",slug:"micko-graco-enterprise",owner_id:session.user.id}).select("id,business_name").single();
        if(createError){setNotice(createError.message);setLoading(false);return;}
        ws=created as Workspace;
      }
      if(cancelled)return;
      setWorkspace(ws);
      const {data:rows,error:productError}=await supabase.from("products").select("id,product_name,variant_name,sku,barcode,unit,selling_price,reorder_level,data_status,inventory_balances(quantity)").eq("workspace_id",ws.id).order("product_name");
      if(cancelled)return;
      if(productError)setNotice(productError.message);else setProducts((rows||[]) as Product[]);
      setLoading(false);
    })();
    return()=>{cancelled=true};
  },[supabase,session]);

  const filtered=products.filter(p=>[p.product_name,p.variant_name||"",p.sku||"",p.barcode||""].join(" ").toLowerCase().includes(query.toLowerCase()));
  const hasLiveStock=products.some(p=>(p.inventory_balances?.length||0)>0);
  const stockCount=products.reduce((n,p)=>n+Number(p.inventory_balances?.[0]?.quantity||0),0);
  const lowCount=hasLiveStock?products.filter(p=>(p.inventory_balances?.length||0)>0&&Number(p.inventory_balances?.[0]?.quantity||0)<=Number(p.reorder_level||0)).length:null;
  const reviewCount=products.filter(p=>p.data_status==="unverified").length;

  async function authenticate(e:React.FormEvent){
    e.preventDefault();if(!supabase)return;setBusy(true);setNotice("");
    const result=authMode==="signup"?await supabase.auth.signUp({email,password}):await supabase.auth.signInWithPassword({email,password});
    if(result.error)setNotice(result.error.message);
    else if(authMode==="signup"&&!result.data.session)setNotice("Check your email to confirm your account, then sign in.");
    setBusy(false);
  }
  async function refreshProducts(){if(!supabase||!workspace)return;const {data:rows}=await supabase.from("products").select("id,product_name,variant_name,sku,barcode,unit,selling_price,reorder_level,data_status,inventory_balances(quantity)").eq("workspace_id",workspace.id).order("product_name");setProducts((rows||[]) as Product[]);}
  async function refreshMovements(){if(!supabase||!workspace)return;const {data,error}=await supabase.from("inventory_movements").select("id,movement_type,quantity_change,notes,reference,created_at,products(product_name)").eq("workspace_id",workspace.id).order("created_at",{ascending:false}).limit(12);if(error)setNotice(error.message);else setMovements((data||[]) as unknown as Movement[]);}
  async function applyAdjustment(e:React.FormEvent){e.preventDefault();if(!supabase||!workspace)return;const delta=Number(adjustForm.quantity_change);if(!adjustForm.product_id||!Number.isFinite(delta)||delta===0){setNotice("Choose a product and enter a non-zero quantity change.");return;}setBusy(true);setNotice("");const {error}=await supabase.rpc("apply_inventory_movement",{p_workspace_id:workspace.id,p_product_id:adjustForm.product_id,p_quantity_change:delta,p_movement_type:adjustForm.movement_type,p_notes:adjustForm.notes||null,p_reference:null});if(error){setNotice(error.message);setBusy(false);return;}setNotice("Stock updated and movement recorded.");setShowAdjust(false);setAdjustForm({product_id:"",quantity_change:"",movement_type:"adjustment",notes:""});await refreshProducts();await refreshMovements();setBusy(false);}
  useEffect(()=>{if(active==="Inventory"&&workspace){refreshMovements();}},[active,workspace]);

  async function addProduct(e:React.FormEvent){
    e.preventDefault();if(!supabase||!workspace)return;setBusy(true);setNotice("");
    const {data,error}=await supabase.from("products").insert({workspace_id:workspace.id,product_name:form.product_name.trim(),sku:form.sku.trim()||null,unit:form.unit,selling_price:Number(form.selling_price||0),reorder_level:Number(form.reorder_level||0),source_system:"manual",data_status:"unverified"}).select("id").single();
    if(error){setNotice(error.message);setBusy(false);return;}
    const quantity=Number(form.quantity||0);
    if(quantity>0){const {error:stockError}=await supabase.rpc("apply_inventory_movement",{p_workspace_id:workspace.id,p_product_id:data.id,p_quantity_change:quantity,p_movement_type:"opening_balance",p_notes:"Opening quantity entered during product setup",p_reference:null});if(stockError)setNotice("Product saved, but opening quantity was not recorded: "+stockError.message);}

    setForm({product_name:"",sku:"",unit:"pcs",selling_price:"",quantity:"",reorder_level:""});setShowAdd(false);setBusy(false);
    await refreshProducts();
  }

  if(!session)return <main className="flex min-h-screen items-center justify-center bg-canvas px-5"><div className="w-full max-w-md rounded-3xl border border-[#eee8e9] bg-white p-8 shadow-soft"><div className="mb-7 flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-plum text-lg font-bold text-white">M</div><div><p className="text-sm font-bold tracking-wide">MICKO-GRACO</p><p className="text-[10px] uppercase tracking-[0.22em] text-[#9a8796]">Commerce · Powered by Stilla Systems</p></div></div><h1 className="text-2xl font-semibold text-ink">{authMode==="signin"?"Welcome back":"Create your workspace access"}</h1><p className="mt-2 text-sm text-[#938792]">Sign in to securely manage your store operations.</p><form onSubmit={authenticate} className="mt-7 space-y-4"><label className="block text-xs font-semibold text-[#6e5d6b]">Email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-[#e9e1e6] bg-[#fbfaf9] px-4 py-3 text-sm outline-none focus:border-[#b994ae]"/></label><label className="block text-xs font-semibold text-[#6e5d6b]">Password<input required minLength={8} type="password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-[#e9e1e6] bg-[#fbfaf9] px-4 py-3 text-sm outline-none focus:border-[#b994ae]"/></label><button disabled={busy} className="w-full rounded-xl bg-plum px-4 py-3 text-sm font-semibold text-white disabled:opacity-60">{busy?"Please wait…":authMode==="signin"?"Sign in":"Create account"}</button></form>{notice&&<p className="mt-4 rounded-xl bg-[#fff7ed] p-3 text-xs text-[#93663e]">{notice}</p>}<button onClick={()=>{setAuthMode(authMode==="signin"?"signup":"signin");setNotice("")}} className="mt-5 text-xs font-semibold text-plum">{authMode==="signin"?"Need access? Create an account":"Already registered? Sign in"}</button><p className="mt-8 border-t border-[#f0ebee] pt-5 text-[10px] text-[#aa9da7]">Secure business workspace · Ghana cedi (GHS)</p></div></main>;

  return <main className="min-h-screen bg-canvas"><div className="flex min-h-screen">
    <aside className="hidden w-[250px] flex-col border-r border-[#eee8e9] bg-white px-5 py-6 lg:flex"><div className="mb-10 flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-plum text-lg font-bold text-white">M</div><div><p className="text-sm font-bold tracking-wide">MICKO-GRACO</p><p className="text-[10px] uppercase tracking-[0.22em] text-[#9a8796]">Commerce</p></div></div><p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a99ba5]">Workspace</p><nav className="space-y-1">{nav.map(item=>{const Icon=item.icon;return <button key={item.label} onClick={()=>setActive(item.label)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${active===item.label?"bg-[#f5edf3] font-semibold text-plum":"text-[#786d78] hover:bg-[#faf7f9]"}`}><Icon size={17}/>{item.label}</button>})}</nav><div className="mt-8 border-t border-[#f0ebee] pt-6"><button onClick={()=>setActive("Integrations & settings")} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#786d78]"><Settings2 size={17}/>Integrations & settings</button></div><div className="mt-auto rounded-2xl bg-[#f8f3f6] p-4"><div className="mb-2 flex items-center gap-2 text-plum"><CircleHelp size={16}/><span className="text-xs font-semibold">Stilla Systems support</span></div><p className="text-xs leading-5 text-[#887b86]">Need help with your workspace or integrations?</p><a href="https://wa.me/233597397912?text=Hello%20Stilla%20Systems%2C%20I%20need%20help%20with%20Micko-Graco%20Commerce." target="_blank" rel="noreferrer" className="mt-3 inline-flex text-xs font-semibold text-plum">Contact support ↗</a></div></aside>
    <section className="min-w-0 flex-1"><header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-[#eee8e9] bg-white/90 px-5 backdrop-blur-xl md:px-9"><div><p className="text-xs text-[#9b8e98]">Micko-Graco Enterprise / {active}</p><h1 className="text-lg font-semibold tracking-tight">{active}</h1></div><div className="flex items-center gap-3"><span className="hidden text-xs text-[#8f838d] sm:inline">{session.user.email}</span><button onClick={async()=>{await supabase?.auth.signOut();}} className="rounded-xl border border-[#eee8e9] p-2.5 text-[#786d78]" aria-label="Sign out"><LogOut size={17}/></button></div></header>
    <div className="mx-auto max-w-[1440px] px-5 py-8 md:px-9"><div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#b08c79]">Micko-Graco Enterprise</p><h2 className="text-2xl font-semibold tracking-tight text-ink md:text-[30px]">Your store, clearly connected.</h2><p className="mt-1 text-sm text-[#938792]">A live operations workspace for your business.</p></div><div className="flex gap-2"><button onClick={()=>setShowAdd(true)} className="rounded-xl bg-plum px-4 py-2.5 text-xs font-semibold text-white shadow-soft"><Plus size={14} className="mr-2 inline"/>Add product</button><button onClick={()=>location.reload()} className="rounded-xl border border-[#e9e1e6] bg-white px-3 py-2.5 text-xs font-semibold text-[#6e5d6b]"><RefreshCw size={14} className="inline"/></button></div></div>
    {notice&&<div className="mb-5 rounded-xl border border-[#eadfcf] bg-[#fffaf2] p-3 text-xs text-[#856a4e]">{notice}</div>}
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[{label:"Products",value:String(products.length),note:"Live catalogue records",icon:Package},{label:"Units in stock",value:loading?"…":hasLiveStock?stockCount.toLocaleString():"—",note:hasLiveStock?"Recorded inventory balances":"Awaiting verified POSNIC stock",icon:Warehouse},{label:"Items at reorder level",value:loading?"…":lowCount===null?"—":String(lowCount),note:hasLiveStock?"Based on saved reorder targets":"Available after stock reconciliation",icon:Boxes},{label:"Needs review",value:String(reviewCount),note:"Catalogue records requiring checks",icon:Activity},{label:"Sales today",value:"—",note:"POSNIC connection pending",icon:ShoppingBag}].map(card=>{const Icon=card.icon;return <div key={card.label} className="rounded-2xl border border-[#eee8e9] bg-white p-5 shadow-soft"><div className="flex items-center justify-between"><span className="text-xs text-[#958994]">{card.label}</span><span className="rounded-xl bg-[#f8f3f6] p-2 text-plum"><Icon size={16}/></span></div><p className="mt-4 text-2xl font-semibold tracking-tight">{card.value}</p><p className="mt-1 text-[11px] text-[#9b8e98]">{card.note}</p></div>})}</div>
    <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#eadfcf] bg-[#fffaf2] p-4"><Activity size={17} className="mt-0.5 text-[#9c7950]"/><div><p className="text-sm font-semibold text-[#654f3d]">POSNIC and workbook reconciliation pending</p><p className="mt-1 text-xs leading-5 text-[#927e6b]">The catalogue is loaded. Workbook stock figures were deliberately excluded, so stock totals and reorder alerts remain blank until POSNIC quantities are reconciled.</p></div></div>
    <div className="rounded-2xl border border-[#eee8e9] bg-white p-5 shadow-soft md:p-6"><div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h3 className="text-sm font-semibold">Live product catalogue</h3><p className="mt-1 text-xs text-[#9b8e98]">Connected to Micko-Graco Enterprise database</p></div><div className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a99ba5]"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search product or SKU" className="w-full rounded-xl border border-[#eee8e9] bg-[#fbfaf9] py-2.5 pl-9 pr-3 text-xs outline-none focus:border-[#b994ae] sm:w-[230px]"/></div></div>
    {loading?<p className="py-12 text-center text-xs text-[#9b8e98]">Loading your workspace…</p>:<div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left"><thead><tr className="border-b border-[#f0ebee] text-[10px] uppercase tracking-[0.12em] text-[#a99ba5]"><th className="pb-3">Product</th><th className="pb-3">SKU / barcode</th><th className="pb-3">Price</th><th className="pb-3">Quantity</th><th className="pb-3">Status</th></tr></thead><tbody>{filtered.map(p=>{const qty=Number(p.inventory_balances?.[0]?.quantity||0);return <tr key={p.id} className="border-b border-[#f5f1f3] last:border-0"><td className="py-4 pr-3"><p className="text-xs font-semibold text-[#443744]">{p.product_name}{p.variant_name?" — "+p.variant_name:""}</p><p className="mt-1 text-[10px] text-[#a99ba5]">{p.unit}</p></td><td className="py-4 pr-3 font-mono text-[10px] text-[#8e808b]">{p.sku||p.barcode||"—"}</td><td className="py-4 pr-3 text-xs font-medium">{money(Number(p.selling_price))}</td><td className="py-4 pr-3 text-xs">{(p.inventory_balances?.length||0)>0?qty:"—"}</td><td className="py-4"><span className={`rounded-full px-2.5 py-1 text-[10px] ${p.data_status==="unverified"?"bg-[#fff4e5] text-[#93663e]":p.data_status==="verified"?"bg-[#edf5ef] text-[#55745c]":"bg-[#f2f4ef] text-[#6d8066]"}`}>{p.data_status==="unverified"?"Needs review":p.data_status==="verified"?"Verified":"Imported"}</span></td></tr>})}</tbody></table>{filtered.length===0&&<div className="py-12 text-center"><Package size={22} className="mx-auto mb-2 text-[#b9aab5]"/><p className="text-sm font-medium text-[#6e5d6b]">{products.length?"No matching products":"Your catalogue is ready for its first product import."}</p><p className="mt-1 text-xs text-[#9b8e98]">Add a product manually now; bulk workbook import is the next build step.</p></div>}</div>}</div>
    <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-[#ebe5e8] pt-5 text-[10px] text-[#aa9da7] sm:flex-row"><span>© 2026 Micko-Graco Commerce · <a href="https://wa.me/233597397912?text=Hello%20Stilla%20Systems%2C%20I%27m%20interested%20in%20your%20services." target="_blank" rel="noopener noreferrer" className="font-semibold text-plum hover:underline">Built with Stilla Systems ↗</a></span><span>Live database connection · POSNIC sync pending</span></footer>
    </div></section></div>
    {showAdd&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241b2b]/35 p-4"><form onSubmit={addProduct} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"><div className="mb-5 flex items-center justify-between"><div><h3 className="text-lg font-semibold">Add product</h3><p className="mt-1 text-xs text-[#9b8e98]">Save a new record to the live catalogue.</p></div><button type="button" onClick={()=>setShowAdd(false)}><X size={18}/></button></div><div className="grid gap-4 sm:grid-cols-2"><label className="text-xs font-semibold text-[#6e5d6b] sm:col-span-2">Product name<input required value={form.product_name} onChange={e=>setForm({...form,product_name:e.target.value})} className="mt-2 w-full rounded-xl border border-[#e9e1e6] px-3 py-2.5 text-sm"/></label><label className="text-xs font-semibold text-[#6e5d6b]">SKU / barcode<input value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})} className="mt-2 w-full rounded-xl border border-[#e9e1e6] px-3 py-2.5 text-sm"/></label><label className="text-xs font-semibold text-[#6e5d6b]">Unit<input value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})} className="mt-2 w-full rounded-xl border border-[#e9e1e6] px-3 py-2.5 text-sm"/></label><label className="text-xs font-semibold text-[#6e5d6b]">Selling price (GHS)<input type="number" min="0" step="0.01" value={form.selling_price} onChange={e=>setForm({...form,selling_price:e.target.value})} className="mt-2 w-full rounded-xl border border-[#e9e1e6] px-3 py-2.5 text-sm"/></label><label className="text-xs font-semibold text-[#6e5d6b]">Opening quantity<input type="number" step="0.001" value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})} className="mt-2 w-full rounded-xl border border-[#e9e1e6] px-3 py-2.5 text-sm"/></label><label className="text-xs font-semibold text-[#6e5d6b] sm:col-span-2">Reorder level<input type="number" min="0" step="0.001" value={form.reorder_level} onChange={e=>setForm({...form,reorder_level:e.target.value})} className="mt-2 w-full rounded-xl border border-[#e9e1e6] px-3 py-2.5 text-sm"/></label></div><div className="mt-6 flex justify-end gap-2"><button type="button" onClick={()=>setShowAdd(false)} className="rounded-xl border border-[#e9e1e6] px-4 py-2.5 text-xs font-semibold">Cancel</button><button disabled={busy} className="rounded-xl bg-plum px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-60">{busy?"Saving…":"Save product"}</button></div></form></div>}
  </main>;
}
