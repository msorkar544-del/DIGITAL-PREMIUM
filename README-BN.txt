DIGITAL PREMIUM — ফ্রি হোস্টিং দিয়ে সম্পূর্ণ সেটআপ
================================================

এই ZIP-এ আছে:
- index.html: ওয়েবসাইটের পেজ
- style.css: Navy Blue + Gold ডিজাইন
- app.js: প্রোডাক্ট, কার্ট, অ্যাকাউন্ট, অর্ডার ও অ্যাডমিন ফাংশন
- supabase.sql: ডাটাবেস ও নিরাপত্তার নিয়ম

গুরুত্বপূর্ণ:
এটি deploy-ready starter project; এখনো অনলাইনে প্রকাশিত বা কোনো Supabase
প্রজেক্টের সঙ্গে যুক্ত নয়। নিচের সেটআপ শেষ না করলে Login/Order/Admin চলবে না।

ধাপ ১ — Supabase backend
1. অভিভাবক/বিশ্বস্ত প্রাপ্তবয়স্কের সহায়তায় Supabase-এ একটি project তৈরি করুন।
2. Project-এর SQL Editor খুলুন।
3. এই ফোল্ডারের supabase.sql ফাইলের সম্পূর্ণ SQL চালান।
4. Project Settings > API থেকে Project URL ও anon/public key নিন।
5. Supabase Project URL ও Publishable Key app.js-এ আগে থেকেই বসানো আছে।
   কখনো service_role/secret key app.js-এ বসাবেন না।

ধাপ ২ — Admin account
1. ওয়েবসাইটে নিজের account তৈরি করুন।
2. Supabase SQL Editor-এ নিচের query চালান; ইমেইলটি নিজের account-এর ইমেইল দিয়ে বদলান:
   insert into public.user_roles(user_id, role)
   select id, 'admin' from auth.users where email = 'YOUR_ACCOUNT_EMAIL'
   on conflict (user_id) do update set role = 'admin';
3. লগআউট করে আবার লগইন করুন। Admin Dashboard দেখা যাবে।
4. Admin dashboard থেকে product যোগ করুন।

ধাপ ৩ — Free hosting (GitHub Pages)
1. GitHub-এ নতুন repository তৈরি করুন।
2. এই ফোল্ডারের index.html, style.css, app.js আপলোড করুন।
3. Repository Settings > Pages-এ যান।
4. Deploy from a branch নির্বাচন করে main branch এবং /(root) সিলেক্ট করুন।
5. Save করুন। GitHub Pages একটি public website address দেবে।
   GitHub-এর ফ্রি Pages সাধারণত public repository-র জন্য ব্যবহার করুন।
   Free plan/feature বদলাতে পারে; প্রকাশের আগে বর্তমান শর্ত দেখে নিন।

ধাপ ৪ — Digital delivery
1. Google Drive-এ প্রতিটি পণ্যের জন্য আলাদা ফোল্ডার রাখুন।
2. শুধু সংশ্লিষ্ট ক্রেতার সঙ্গে share করার উপযোগী delivery link তৈরি করুন।
3. Admin Dashboard > Orders-এ গিয়ে পেমেন্ট যাচাইয়ের পর delivery URL বসান।
4. Status Delivered করে Update চাপুন।
5. ক্রেতা নিজের account-এর order section থেকে delivery link দেখতে পাবে।

পেমেন্ট:
এই starter-এ স্বয়ংক্রিয় bKash/Nagad/card gateway নেই। প্রথমে নিরাপদ ও
অভিভাবক-পরিচালিত পদ্ধতিতে অর্ডার ও পেমেন্ট যাচাই করুন। কোনো পেমেন্ট PIN,
OTP বা পাসওয়ার্ড ওয়েবসাইটে চাইবেন না।

লাইসেন্স:
অন্যের ডিজিটাল পণ্য বিক্রির আগে লিখিত resale/commercial permission নিশ্চিত করুন।

নিরাপত্তা ও সীমাবদ্ধতা:
- anon/public key browser-এ থাকা স্বাভাবিক; service_role key কখনো প্রকাশ করবেন না।
- Supabase Auth email confirmation settings আপনার প্রয়োজনমতো কনফিগার করুন।
- পেমেন্ট গেটওয়ে, কুপন, ইনভয়েস, অটো-ইমেইল ও Drive API automation এখনো যুক্ত নয়।
- বাস্তব ক্রেতার ডেটা নেওয়ার আগে privacy policy, terms, refund policy এবং
  security review সম্পন্ন করুন।
- ডোমেইন কেনা বাধ্যতামূলক নয়; free host-এর subdomain দিয়েই প্রথমে পরীক্ষা করুন।
