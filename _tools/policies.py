# Regenerates terms/privacy/refunds/delivery/contact.html. Usage: python3 _tools/policies.py .  (run from the repo root)
import sys, os, html
OUT = sys.argv[1]
UPDATED = "23 November 2026"
BIZ = "The Picnic Stories"
ADDR = "K-19/20, DLF Phase 2, Sector 25, Gurugram, Haryana 122002, India"
EMAIL = "team@picnicstories.com"
PHONE = "+91 97737 03982"
WA = "https://wa.me/919773703982"

NAV = [("terms","Terms"),("privacy","Privacy"),("refunds","Refunds and cancellation"),("delivery","Delivery"),("contact","Contact")]

SHELL = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · The Picnic Stories Invites</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="https://invites.picnicstories.com/{slug}">
<link rel="icon" href="/favicon.ico">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Gloock&display=swap">
<style>
:root {{ --ground:#1d1219; --raised:#281a23; --ink:#f6ead6; --muted:#cdbba6; --gold:#d9b25f; --line:#3d2b35;
  --f-display:"Gloock", Georgia, serif; --f-body:"Figtree","Segoe UI",system-ui,sans-serif; }}
* {{ box-sizing:border-box; }}
html {{ -webkit-text-size-adjust:100%; }}
body {{ margin:0; background:var(--ground); color:var(--ink); font-family:var(--f-body); font-size:17px; line-height:1.65; }}
a {{ color:var(--gold); }}
:focus-visible {{ outline:3px solid var(--gold); outline-offset:3px; }}
.wrap {{ max-width:760px; margin:0 auto; padding:0 20px; }}
header {{ display:flex; align-items:center; justify-content:space-between; gap:12px; padding:18px 0; border-bottom:1px solid var(--line); }}
.brand {{ display:flex; align-items:center; gap:10px; text-decoration:none; color:var(--ink); font-weight:600; font-size:15px; }}
.brand img {{ width:34px; height:34px; border-radius:50%; }}
.kicker {{ font-size:13px; font-weight:700; letter-spacing:.2em; text-transform:uppercase; color:var(--gold); margin:40px 0 8px; }}
h1, h2 {{ font-family:var(--f-display); font-weight:400; line-height:1.12; text-wrap:balance; }}
h1 {{ font-size:clamp(34px,6vw,48px); margin:0 0 8px; }}
h2 {{ font-size:24px; margin:36px 0 10px; }}
p, ul {{ margin:0 0 14px; text-wrap:pretty; }}
ul {{ padding-left:22px; }} li {{ margin-bottom:6px; }}
.dated {{ color:var(--muted); font-size:14px; margin-bottom:28px; }}
.card {{ background:var(--raised); border:1px solid var(--line); border-radius:14px; padding:18px 20px; margin:18px 0; }}
.card p:last-child {{ margin:0; }}
nav.legal {{ display:flex; flex-wrap:wrap; gap:8px 18px; padding:28px 0 8px; margin-top:48px; border-top:1px solid var(--line); font-size:15px; }}
nav.legal a[aria-current] {{ color:var(--ink); text-decoration:none; font-weight:600; }}
footer {{ padding:8px 0 48px; color:var(--muted); font-size:14px; }}
</style>
</head>
<body>
<div class="wrap">
<header>
  <a class="brand" href="/"><img src="/logo-mark.png" alt="" width="34" height="34">The Picnic Stories Invites</a>
  <a href="/" style="font-size:15px">Back to site</a>
</header>
<main>
<p class="kicker">Policies</p>
<h1>{title}</h1>
<p class="dated">Last updated {updated}</p>
{body}
</main>
<nav class="legal" aria-label="Policies">{nav}</nav>
<footer><p>The Picnic Stories Invites is a service of {biz}, {addr}.</p></footer>
</div>
</body>
</html>
"""

CONTACT_CARD = f"""<div class="card">
<p><b>{BIZ}</b><br>{ADDR}</p>
<p>Email: <a href="mailto:{EMAIL}">{EMAIL}</a><br>Phone and WhatsApp: <a href="{WA}">{PHONE}</a></p>
</div>"""

PAGES = {}

PAGES["terms"] = ("Terms of service", "The terms for using The Picnic Stories Invites and buying a wedding invite website.", f"""
<p>These terms apply when you use invites.picnicstories.com or buy an invite from us. The service is run by {BIZ}, {ADDR} ("we", "us"). By filling in the form or paying, you agree to these terms.</p>

<h2>What we provide</h2>
<p>A wedding invite in the form of a web page. You fill in the form with your wedding details, pick a design, and get a private preview link straight away. Once you pay, the same link goes live and anyone you share it with can open it.</p>
<p>Each invite includes your names, families, functions, venue with a map link, a countdown, an RSVP button that opens WhatsApp, and optional photos and music from our list.</p>

<h2>Price and payment</h2>
<ul>
<li>The price is ₹1,999 per wedding for invites paid on or before 31 December 2026 (launch price), and ₹3,999 per wedding from 1 January 2027 (India time). Prices are in Indian Rupees, including any applicable taxes. The price shown when you pay is the price you are charged.</li>
<li>Making a preview is free. You pay only when you want the invite to go live.</li>
<li>Payments are processed by Razorpay. We never see or store your card, UPI or bank login details.</li>
<li>One payment covers one invite for one wedding.</li>
</ul>

<h2>Your content</h2>
<ul>
<li>You are responsible for the names, dates, times, places and photos you put on the invite. Please check them carefully in the preview before you pay.</li>
<li>Only upload photos you have the right to use. By uploading, you allow us to store and show them on your invite.</li>
<li>Do not use the service for anything unlawful, hateful or misleading. We may take an invite offline if it breaks this rule, and in that case no refund is due.</li>
</ul>

<h2>Changes after you pay</h2>
<p>You can change your details, photos and music yourself at any time, before and after the invite goes live, using the private edit link you were given. Keep that link safe: anyone who has it can edit your invite.</p>

<h2>How long your invite stays online</h2>
<p>Your invite stays online until three months after the wedding date. After that we may take it offline.</p>

<h2>Who can see your invite</h2>
<p>Before payment, only people with your private preview link can see it. After payment, anyone who has the invite link can open it. We ask search engines not to list invite pages, but anyone you send the link to can pass it on.</p>

<h2>Designs and artwork</h2>
<p>The designs, layouts and code belong to us. The artwork in the designs comes from public-domain works. You may share your invite link and screenshots of it freely; you may not copy the designs to make other invites.</p>

<h2>Availability</h2>
<p>We work to keep invites online at all times, but we cannot promise the service will never be interrupted. If something on our side stops your invite from working, we will fix it as quickly as we can. Our total responsibility to you for any claim is limited to the amount you paid us.</p>

<h2>Refunds</h2>
<p>See our <a href="/refunds">refund and cancellation policy</a>.</p>

<h2>Changes to these terms</h2>
<p>We may update these terms. The date at the top shows the latest version. The terms in force when you paid apply to your purchase.</p>

<h2>Law and disputes</h2>
<p>These terms are governed by the laws of India. Courts in Gurugram, Haryana have jurisdiction, without limiting your rights under the Consumer Protection Act, 2019.</p>

<h2>Contact</h2>
{CONTACT_CARD}
""")

PAGES["privacy"] = ("Privacy policy", "What information The Picnic Stories Invites collects, why, and who can see it.", f"""
<p>This policy explains what we collect when you use invites.picnicstories.com, what we use it for, and who can see it. The service is run by {BIZ}, {ADDR}. It is written with the Digital Personal Data Protection Act, 2023 in mind.</p>

<h2>What we collect</h2>
<ul>
<li><b>Your contact details:</b> your name and WhatsApp number, and your email address if you give it, so we can reach you about your invite and send your links and receipt.</li>
<li><b>What you put on the invite:</b> the couple's names, family names, dates, times, venues, the contact names and phone numbers you list for guests, and any photos you upload.</li>
<li><b>Payment records:</b> the amount, date, and the payment and order reference numbers Razorpay sends us. Razorpay handles your card, UPI or bank details; we never receive them.</li>
<li><b>Basic technical logs:</b> our hosting providers keep standard server logs, such as IP address and browser type, for security and to fix problems.</li>
<li><b>Where you came from:</b> if you arrive from one of our links (for example our email or an ad), we note that link's campaign name with your invite, so we know which campaigns work.</li>
</ul>

<h2>Analytics and advertising</h2>
<p>On our homepage, the sign-up page and the sample designs (not on your invite, which your guests see) we use:</p>
<ul>
<li><b>Vercel Web Analytics</b> to count visits to each page. It does not use cookies or identify you.</li>
<li><b>The Meta pixel</b> (Facebook and Instagram) to measure whether our ads work: it reports when someone views a design, makes a preview, opens the payment window or pays. Meta may use cookies for this. When you pay, we also send Meta the payment amount with your email address and phone number in scrambled (hashed) form so it can match the sale to an ad; Meta does not receive your invite's details.</li>
</ul>
<p>You can turn off ad personalisation in your Facebook or Instagram settings, or use your browser's privacy settings to block these.</p>

<h2>What we use it for</h2>
<ul>
<li>To make your invite and show it to the people you share it with.</li>
<li>To take payment and keep records the law requires.</li>
<li>To contact you about your invite, for example if something needs fixing.</li>
</ul>
<p>We do not sell your information, and we do not use the details on your invite for marketing.</p>

<h2>Who can see it</h2>
<ul>
<li><b>People with your invite link</b> can see everything you put on the invite, including names, phone numbers and photos. Before payment only people with your private preview link can see it. We ask search engines not to list invite pages.</li>
<li><b>Our service providers,</b> only as needed to run the service: Supabase (database and photo storage, servers in Mumbai), Vercel (website hosting and visit counts), Razorpay (payments), Resend (sending our emails) and Meta (measuring our ads, as described above).</li>
<li>Authorities, if the law requires it.</li>
</ul>

<h2>How long we keep it</h2>
<p>Your invite stays online until three months after the wedding. You can ask us to delete your invite and details at any time. We keep payment records for as long as tax law requires.</p>

<h2>Your rights</h2>
<p>You can ask us to show you, correct or delete the personal information we hold about you. You can correct most of it yourself through your private edit link. For anything else, contact us below; we may need to confirm it is you first.</p>

<h2>Information about other people</h2>
<p>If you put other people's names, phone numbers or photos on your invite, please make sure they are happy for you to share them.</p>

<h2>Contact and grievances</h2>
<p>For privacy questions, requests or complaints, contact us:</p>
{CONTACT_CARD}
""")

PAGES["refunds"] = ("Refund and cancellation policy", "When you can get a refund for The Picnic Stories Invites, and how to ask.", f"""
<div class="card"><p><b>In short:</b> making a preview is free, so you can check everything before paying. Your invite goes live the moment you pay, so a payment is not refundable once made, except in the cases below where something went wrong on our side.</p></div>

<h2>Before you pay</h2>
<p>You can make and change your preview as many times as you like without paying anything. Please check every name, date, time and place before you pay.</p>

<h2>When you get a full refund</h2>
<ul>
<li>You were charged more than once for the same invite. We refund the extra payments.</li>
<li>You paid but your invite did not go live, and we cannot make it live within 48 hours of you telling us.</li>
<li>Your invite stops working because of a problem on our side before the wedding, and we cannot fix it within 48 hours of you telling us.</li>
</ul>

<h2>When there is no refund</h2>
<ul>
<li>You change your mind after paying.</li>
<li>The wedding is postponed or cancelled. You can change the dates on your invite yourself at no cost instead.</li>
<li>There is a mistake in details you entered. You can correct it yourself at any time through your edit link.</li>
<li>We take an invite offline because it broke our <a href="/terms">terms</a>.</li>
</ul>

<h2>Cancelling</h2>
<p>You can ask us to take your invite offline at any time. Taking it offline does not by itself give a refund, except in the cases listed above.</p>

<h2>How to ask for a refund</h2>
<p>Contact us on WhatsApp or by email with the couple's names, your invite link, and the payment reference from your receipt. We reply within 2 working days.</p>
<p>Approved refunds are sent to the original payment method within 5 to 7 working days. Your bank may take a few more days to show it.</p>

<h2>Contact</h2>
{CONTACT_CARD}
""")

PAGES["delivery"] = ("Delivery policy", "How and when your wedding invite website is delivered.", f"""
<p>The Picnic Stories Invites is a digital service. Nothing is shipped or posted.</p>

<h2>How you receive your invite</h2>
<ul>
<li>When you fill in the form, you get a private preview link straight away, on the same page.</li>
<li>When you pay, the same link goes live within a few minutes. You share it with your guests yourself, for example on WhatsApp.</li>
<li>You also get a private edit link for changing your details later. Keep it safe.</li>
</ul>

<h2>If your link does not work</h2>
<p>If your invite is not live within 30 minutes of paying, contact us with your payment reference and we will sort it out. If we cannot make it live within 48 hours, you get a full refund as set out in our <a href="/refunds">refund policy</a>.</p>

<h2>Contact</h2>
{CONTACT_CARD}
""")

PAGES["contact"] = ("Contact us", "How to reach The Picnic Stories Invites.", f"""
<p>Questions about your invite, a payment, or a change you can't make yourself? Message us on WhatsApp for the quickest reply. We reply within 2 working days.</p>
{CONTACT_CARD}
<p>When you write about an existing invite, please include the couple's names and your invite link. For a payment, include the payment reference from your receipt.</p>
""")

for slug,(title,desc,body) in PAGES.items():
    nav = " ".join(f'<a href="/{s}"' + (' aria-current="page"' if s==slug else '') + f'>{html.escape(l)}</a>' for s,l in NAV)
    out = SHELL.format(title=html.escape(title), desc=html.escape(desc), slug=slug, updated=UPDATED, body=body.strip(), nav=nav, biz=BIZ, addr=ADDR)
    open(os.path.join(OUT, slug + ".html"), "w", encoding="utf-8").write(out)
    print("wrote", slug)
