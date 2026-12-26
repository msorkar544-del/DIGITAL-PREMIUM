import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// Supabase project details বসানোর পরেই backend চালু হবে।
const SUPABASE_URL = "https://wgafehzedlohvxpdgasb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_UaIn-0GOAsh6ZFYdXN4hVQ_XWIV1kYW";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("PASTE_") && !SUPABASE_ANON_KEY.includes("PASTE_");
const db = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const $ = (id) => document.getElementById(id);
let products = [], cart = JSON.parse(sessionStorage.getItem("dp_cart") || "[]"), user = null, admin = false, editingId = null, category = "সব";

function money(n){return "৳" + Number(n || 0).toLocaleString("en-BD",{maximumFractionDigits:2});}
function msg(id,t){$(id).textContent=t;}
function toast(t){$("toast").textContent=t;$("toast").style.display="block";setTimeout(()=>$("toast").style.display="none",2600);}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function saveCart(){sessionStorage.setItem("dp_cart",JSON.stringify(cart));renderCart();}
function cartTotal(){return cart.reduce((s,x)=>s+x.price*x.quantity,0);}
function renderCart(){
 $("cart-count").textContent=cart.reduce((s,x)=>s+x.quantity,0);
 $("cart-total").textContent=money(cartTotal());
 $("cart-items").innerHTML=cart.length?cart.map(x=>`<div class="cart-line"><div><b>${esc(x.name)}</b><div>${money(x.price)} × ${x.quantity}</div></div><button data-remove="${x.id}">সরান</button></div>`).join(""):'<p class="muted">কার্ট খালি।</p>';
 document.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{cart=cart.filter(x=>x.id!==b.dataset.remove);saveCart();});
}
function addToCart(id){const p=products.find(x=>x.id===id);if(!p)return;const found=cart.find(x=>x.id===id);if(found)found.quantity++;else cart.push({id:p.id,name:p.name,price:Number(p.price),quantity:1});saveCart();toast("কার্টে যোগ হয়েছে");}
function renderProducts(){
 const term=$("search").value.trim().toLowerCase();
 const filtered=products.filter(p=>(category==="সব"||p.category===category)&&(`${p.name} ${p.category} ${p.description}`).toLowerCase().includes(term));
 $("product-grid").innerHTML=filtered.length?filtered.map(p=>`<article class="product"><div class="product-image">${p.preview_url?`<img src="${esc(p.preview_url)}" alt="">`:esc(p.category||"DIGITAL")}</div><div class="product-body"><span class="tag">${esc(p.category)}</span><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p><div class="product-foot"><span class="price">${money(p.price)}</span><button class="small-btn" data-add="${p.id}">কার্টে যোগ</button></div></div></article>`).join(""):'<div class="empty">এখনো কোনো প্রোডাক্ট পাওয়া যায়নি।</div>';
 document.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>addToCart(b.dataset.add));
 const cats=["সব",...new Set(products.map(p=>p.category).filter(Boolean))];
 $("category-list").innerHTML=cats.map(c=>`<button class="chip ${c===category?"active":""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
 document.querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{category=b.dataset.cat;renderProducts();});
}
async function loadProducts(){
 if(!db){$("product-grid").innerHTML='<div class="empty">ওয়েবসাইটের backend এখনো সংযুক্ত হয়নি। README-এর সেটআপ ধাপ অনুসরণ করুন।</div>';return;}
 const {data,error}=await db.from("products").select("*").eq("active",true).order("created_at",{ascending:false});
 if(error){$("product-grid").innerHTML='<div class="empty">প্রোডাক্ট লোড করা যায়নি। Supabase SQL ও configuration যাচাই করুন।</div>';return;}
 products=data||[];renderProducts();
}
async function refreshUser(){
 if(!db)return;
 const {data}=await db.auth.getSession();user=data.session?.user||null;
 $("auth-panel").hidden=!!user;$("user-panel").hidden=!user;
 $("user-email").textContent=user?.email||"";
 if(user){const {data:r}=await db.from("user_roles").select("role").eq("user_id",user.id).maybeSingle();admin=r?.role==="admin";}
 else admin=false;
 $("admin").hidden=!admin;
 await loadOrders();
 if(admin)await loadAdmin();
}
async function loadOrders(){
 if(!db||!user){$("orders-area").innerHTML="";return;}
 const {data,error}=await db.from("orders").select("*").order("created_at",{ascending:false});
 if(error){$("orders-area").textContent="অর্ডার লোড করা যায়নি।";return;}
 $("orders-area").innerHTML="<h3>আমার অর্ডার</h3>"+(data||[]).map(o=>`<div class="order-card"><b>অর্ডার #${o.id.slice(0,8)}</b><br>মোট: ${money(o.total)} · অবস্থা: ${esc(o.status)}${o.delivery_url&&o.status==="delivered"?`<br><a href="${esc(o.delivery_url)}" target="_blank" rel="noopener">ডেলিভারি ডাউনলোড / খুলুন</a>`:""}</div>`).join("");
}
$("login").onclick=async()=>{if(!db)return msg("auth-message","প্রথমে Supabase সেটআপ করুন।");const {error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});msg("auth-message",error?.message||"লগইন সফল");await refreshUser();};
$("signup").onclick=async()=>{if(!db)return msg("auth-message","প্রথমে Supabase সেটআপ করুন।");const {error}=await db.auth.signUp({email:$("email").value,password:$("password").value});msg("auth-message",error?.message||"অ্যাকাউন্ট তৈরি হয়েছে। ইমেইল যাচাই করুন।");};
$("logout").onclick=async()=>{await db.auth.signOut();user=null;admin=false;refreshUser();};
$("search").oninput=renderProducts;
$("cart-open").onclick=()=>{$("cart-drawer").classList.add("open");$("scrim").classList.add("show");};
function closeCart(){$("cart-drawer").classList.remove("open");$("scrim").classList.remove("show");}
$("cart-close").onclick=closeCart;$("scrim").onclick=closeCart;
$("checkout").onclick=async()=>{
 if(!db)return msg("cart-message","Backend সেটআপ না হওয়া পর্যন্ত অর্ডার নেওয়া যাবে না।");
 if(!user){msg("cart-message","অর্ডার করতে আগে লগইন করুন।");$("account").scrollIntoView();return;}
 if(!cart.length){msg("cart-message","আপনার কার্ট খালি।");return;}
 const items=cart.map(x=>({product_id:x.id,quantity:x.quantity}));
 const {data,error}=await db.rpc("create_order",{p_items:items});
 if(error){msg("cart-message",error.message);return;}
 cart=[];saveCart();msg("cart-message","অর্ডার জমা হয়েছে: "+data);await loadOrders();toast("অর্ডার সফলভাবে জমা হয়েছে");closeCart();
};
function resetForm(){editingId=null;$("product-form").reset();$("p-active").checked=true;$("form-heading").textContent="নতুন প্রোডাক্ট যোগ করুন";}
$("form-reset").onclick=resetForm;
$("product-form").onsubmit=async(e)=>{
 e.preventDefault();if(!admin)return;
 const row={name:$("p-name").value.trim(),category:$("p-category").value.trim(),price:Number($("p-price").value),preview_url:$("p-image").value.trim()||null,description:$("p-description").value.trim(),active:$("p-active").checked};
 const q=editingId?db.from("products").update(row).eq("id",editingId):db.from("products").insert(row);
 const {error}=await q;if(error){msg("product-message",error.message);return;}msg("product-message","প্রোডাক্ট সেভ হয়েছে।");resetForm();await loadProducts();await loadAdmin();
};
async function loadAdmin(){
 const {data:ps}=await db.from("products").select("*").order("created_at",{ascending:false});
 $("admin-products").innerHTML=(ps||[]).map(p=>`<div class="admin-row"><span><b>${esc(p.name)}</b><br>${money(p.price)} · ${p.active?"Active":"Hidden"}</span><span><button class="small-btn" data-edit="${p.id}">Edit</button><button class="small-btn" data-toggle="${p.id}" data-active="${p.active}">${p.active?"Hide":"Show"}</button></span></div>`).join("")||"কোনো প্রোডাক্ট নেই।";
 document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>{const p=ps.find(x=>x.id===b.dataset.edit);editingId=p.id;$("p-name").value=p.name;$("p-category").value=p.category;$("p-price").value=p.price;$("p-image").value=p.preview_url||"";$("p-description").value=p.description;$("p-active").checked=p.active;$("form-heading").textContent="প্রোডাক্ট পরিবর্তন করুন";$("product-form").scrollIntoView();});
 document.querySelectorAll("[data-toggle]").forEach(b=>b.onclick=async()=>{await db.from("products").update({active:b.dataset.active!=="true"}).eq("id",b.dataset.toggle);await loadProducts();await loadAdmin();});
 const {data:orders}=await db.from("orders").select("*").order("created_at",{ascending:false});
 $("admin-orders").innerHTML=(orders||[]).map(o=>`<div class="order-card"><b>#${o.id.slice(0,8)}</b> · ${money(o.total)} · ${esc(o.status)}<input data-delivery="${o.id}" placeholder="Google Drive delivery URL" value="${esc(o.delivery_url||"")}"><select data-status="${o.id}"><option value="pending" ${o.status==="pending"?"selected":""}>Pending</option><option value="paid" ${o.status==="paid"?"selected":""}>Paid</option><option value="delivered" ${o.status==="delivered"?"selected":""}>Delivered</option><option value="cancelled" ${o.status==="cancelled"?"selected":""}>Cancelled</option></select><button class="small-btn" data-save-order="${o.id}">আপডেট</button></div>`).join("")||"এখনো অর্ডার নেই।";
 document.querySelectorAll("[data-save-order]").forEach(b=>b.onclick=async()=>{const id=b.dataset.saveOrder;const delivery_url=document.querySelector(`[data-delivery="${id}"]`).value.trim()||null;const status=document.querySelector(`[data-status="${id}"]`).value;const {error}=await db.from("orders").update({delivery_url,status}).eq("id",id);toast(error?error.message:"অর্ডার আপডেট হয়েছে");await loadAdmin();await loadOrders();});
}
renderCart();
if(db){db.auth.onAuthStateChange(()=>setTimeout(refreshUser,0));refreshUser();loadProducts();}
else {$("product-grid").innerHTML='<div class="empty">প্রাথমিক ফাইল প্রস্তুত। Backend সংযুক্ত করতে README ও supabase.sql দেখুন।</div>';}
