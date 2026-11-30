// Live chat for law firms: human-staffed chat, AI chatbots and hybrid intake, with the ABA and Texas
// ethics rules that shape them. Rule text was checked against the ABA's August 2018 report on Rules
// 7.1-7.5, a 2024 reproduction of the Model Rules and Formal Opinion 512, and the Texas Center for
// Legal Ethics. General information only, not legal advice.
import type { BlogArticle } from "../blog-data";

const SRC = {
  hbr: { label: "Harvard Business Review — The Short Life of Online Sales Leads (Oldroyd, McElheran & Elkington, March 2011)", url: "https://hbr.org/2011/03/the-short-life-of-online-sales-leads" },
  hbrSummary: { label: "SmartCompany — Are you letting online leads go cold? (2011 summary of the HBR lead-response audit)", url: "https://www.smartcompany.com.au/marketing/20110704-are-you-letting-online-leads-go-cold/" },
  clio2024: { label: "2Civility (Illinois Supreme Court Commission on Professionalism) — 2024 Clio Legal Trends Report: Fixing the First Impression Problem for Law Firms", url: "https://www.2civility.org/2024-clio-legal-trends-report-fixing-the-first-impression-problem-for-law-firms/" },
  aba2018: { label: "ABA Center for Professional Responsibility — Report on amendments to Model Rules 7.1–7.5 adopted August 2018 (Rules 7.2 and 7.3 with comments)", url: "https://www.ctbar.org/docs/default-source/rules-committee/november-2018/item-03-05-(111918)-aba-report-amends-to-rules-7-1-7-5-aba-model-rpc" },
  abaRules512: { label: "ABA Model Rules of Professional Conduct (Rules 1.18 and 5.3) and ABA Formal Opinion 512, Generative Artificial Intelligence Tools (July 29, 2024), as reproduced in ACC conference materials", url: "https://acc.com/sites/default/files/2024-12/Preprogram-ACC-Ethical-Quandaries-in-Legal-Practice-AI-Edition-Supplemental-Materials.pdf" },
  tx705: { label: "Texas Center for Legal Ethics — Professional Ethics Committee Opinion 705 (February 2025), generative AI", url: "https://legalethicstexas.com/resources/opinions/opinion-705/" },
  tx703: { label: "Texas Center for Legal Ethics — Texas Disciplinary Rules of Professional Conduct, Rule 7.03 (Solicitation and Other Prohibited Communications)", url: "https://legalethicstexas.com/resources/rules/texas-disciplinary-rules-of-professional-conduct/solicitation-and-other-prohibited-communications" },
};

const article: BlogArticle = {
  slug: "law-firm-live-chat-intake",
  title: "Live Chat for Law Firms: How to Capture After-Hours Leads Without Ethics Trouble",
  seoTitle: "Live Chat for Law Firms: Intake, AI Chatbots & Ethics",
  excerpt: "When a prospective client reaches out at night, the firm that answers first has the edge. Here is how human-staffed live chat, AI chatbots and hybrid setups handle legal intake, and the ABA and Texas rules that shape each one.",
  seoDescription: "Law firm live chat explained: human vs AI vs hybrid intake, sample scripts, conflict-check limits, ABA Rules 1.18, 5.3, 7.2, 7.3 and AI ethics opinions.",
  category: "Industry Guides",
  pillar: "industry",
  priority: 3,
  author: "Hunain Qureshi",
  date: "2026-11-27",
  readTime: "19 min read",
  featured: false,
  keywords: [
    "law firm live chat",
    "live chat for lawyers",
    "legal intake chat",
    "law firm chatbot",
    "AI chatbot for law firms",
    "virtual receptionist law firm",
    "legal lead intake",
    "law firm lead generation",
    "after-hours legal intake",
    "live chat for law firms",
  ],
  relatedService: "/services/ai-automation",
  sources: [SRC.hbr, SRC.hbrSummary, SRC.clio2024, SRC.aba2018, SRC.abaRules512, SRC.tx705, SRC.tx703],
  cover: { kicker: "Live chat intake your law firm can trust", motif: "flow" },
  about: [
    { name: "law firm", sameAs: "https://www.wikidata.org/wiki/Q613142" },
    { name: "online chat", sameAs: "https://www.wikidata.org/wiki/Q287198" },
    { name: "chatbot", sameAs: "https://www.wikidata.org/wiki/Q870780" },
    { name: "lead generation", sameAs: "https://www.wikidata.org/wiki/Q1583910" },
  ],
  takeaways: [
    "Responsiveness is a real gap in legal intake: in Clio's 2024 secret-shopper study, only 33% of law firms answered prospective clients' emails and only 40% answered the phone.",
    "Chat should gather the minimum facts, run basic screening, book consultations and route emergencies. It should never give legal advice or promise results.",
    "Collect names for a conflict check before collecting the story. ABA Model Rule 1.18 protects what prospective clients tell you even if you never take the case.",
    "Human chat agents, AI chatbots and hybrid setups can all work, but the firm stays responsible for them under Rule 5.3 and, for AI, the duties ABA Formal Opinion 512 describes.",
    "Proactive chat prompts, per-lead vendor fees and AI answers each have rules attached, and Texas Rule 7.03 is broader than the ABA model rule. Check your state's version before launch.",
  ],
  faqs: [
    {
      question: "Is live chat on a law firm website considered solicitation?",
      answer: "Generally not under the ABA Model Rules. Comment [1] to Rule 7.3 says a communication directed to the general public, such as a website, or made in response to a request for information is not a solicitation, and Comment [2] says live person-to-person contact does not include chat rooms or text messages. States differ: Texas Rule 7.03 covers lawyer-initiated electronic contact that is live or electronically interactive, so have counsel review proactive chat prompts.",
    },
    {
      question: "Can a law firm chatbot give legal advice?",
      answer: "It shouldn't. ABA Formal Opinion 512 says lawyers may not leave it to generative AI tools alone to offer legal advice to clients, and Texas Opinion 705 says lawyers cannot blindly rely on AI answers. A law firm chatbot should answer only from firm-approved content, such as office hours, practice areas and how consultations work, and hand anything that needs judgment to a person.",
    },
    {
      question: "Does chatting with a law firm create an attorney-client relationship?",
      answer: "A chat by itself shouldn't, and your disclaimer should say so plainly. But under ABA Model Rule 1.18, a person who consults a lawyer about possibly hiring them becomes a prospective client, and the firm must protect what they share even if no representation follows. Comment [2] says a consultation is likely if a firm invites information without clear warnings that limit its obligations. Use a short, plain-language notice at the start of every chat.",
    },
    {
      question: "What information should a law firm chat collect?",
      answer: "Only what the firm needs to decide whether it can and will help: the person's name and contact details, the names of other parties for a conflict check, the practice area, the county or city, key dates such as an accident or court date, and how the person prefers to be contacted. Leave the detailed story for the consultation with an attorney, after the conflict check has cleared.",
    },
    {
      question: "Can a law firm pay a chat vendor or lead generator per lead?",
      answer: "Under ABA Model Rule 7.2, a lawyer may pay for generating client leads as long as the lead generator does not recommend the lawyer, the payment is consistent with Rules 1.5(e) and 5.4, and its communications are not misleading under Rule 7.1. A vendor that answers your own website chat is usually paid as a service provider. Texas Rule 7.03 has its own limits on paying for referrals, so check your state's rules.",
    },
    {
      question: "Is a human live chat service or an AI chatbot better for a law firm?",
      answer: "It depends on volume, budget and practice area. Trained human agents handle distressed or unusual visitors with judgment and empathy, but they cost more and depend on staffing. AI chatbots are consistent and always available, but they need strict limits on what they can say. Many firms use a hybrid: AI greets visitors and collects basic details, and people handle qualification, urgent matters and anything sensitive.",
    },
    {
      question: "Has the State Bar of Texas issued guidance on generative AI?",
      answer: "Yes. The Professional Ethics Committee for the State Bar of Texas issued Opinion 705 in February 2025. It says lawyers should acquire basic technological competence before using a generative AI tool, make sure it does not imperil confidential client information, always verify the accuracy of its responses, and not charge clients for time saved by using it. Texas lawyers using AI intake tools should read the full opinion.",
    },
  ],
  content: {
    sections: [
      {
        heading: "The 9:40 PM problem: why law firm live chat matters",
        body: "Picture a hypothetical visitor. It is 9:40 PM on a weeknight. She was rear-ended on the 610 Loop that afternoon, her neck has stiffened, and the other driver's insurer has already left a voicemail. She opens three law firm websites in three tabs.\n\nThe first has a contact form promising a reply \"within one business day.\" The second has a phone number that goes to voicemail. The third has a chat window that answers in seconds, explains that chat can't give legal advice, takes her name and the other driver's name for a conflict check, asks when the accident happened, and books a consultation for 9 AM. You can guess which firm she talks to first.\n\nLive chat lets you be the first firm to respond, at the hour people are actually looking. Done badly, it gives legal advice it shouldn't or collects confidential details before a conflict check. This guide covers both the lead generation case and the ethics rules that shape chat intake.\n\nA note before we start: Cardinal builds AI chat assistants, intake automations and CRM integrations. We don't run a staffed live chat service; firms buy that from specialist vendors, and we'll cover what to check when you do.",
      },
      {
        heading: "Why speed to lead matters for law firms",
        body: "The best-known study of lead response time is a 2011 Harvard Business Review article, [The Short Life of Online Sales Leads](https://hbr.org/2011/03/the-short-life-of-online-sales-leads). Its conclusion: most companies are not responding nearly fast enough. As [summarized by SmartCompany](https://www.smartcompany.com.au/marketing/20110704-are-you-letting-online-leads-go-cold/), the audit of 2,241 U.S. companies found that 37% responded within an hour and 23% never responded at all. Firms that tried to contact a lead within an hour were nearly seven times as likely to qualify it as those that waited an hour or longer.\n\nThat study covered all industries and is more than a decade old, but legal-specific research points the same way. For its 2024 Legal Trends Report, Clio had a third-party research company contact 500 U.S. law firms posing as prospective clients. According to a [summary by the Illinois Supreme Court Commission on Professionalism](https://www.2civility.org/2024-clio-legal-trends-report-fixing-the-first-impression-problem-for-law-firms/), just 33% of firms responded to the emails (down from 40% in 2019) and only 40% answered the phone calls (down from 56%). Only 12% of the shoppers said they were likely to recommend the firms they contacted.\n\nA firm that answers quickly and clearly is already ahead of most of its market, and chat is one of the cheapest ways to do it, nights and weekends included.",
        visual: {
          kind: "stats",
          title: "How quickly businesses answer new inquiries",
          caption: "Sources: Clio 2024 Legal Trends Report secret-shopper study of 500 U.S. law firms, as summarized by [2Civility](https://www.2civility.org/2024-clio-legal-trends-report-fixing-the-first-impression-problem-for-law-firms/); Harvard Business Review audit of 2,241 U.S. companies across industries (2011), as summarized by [SmartCompany](https://www.smartcompany.com.au/marketing/20110704-are-you-letting-online-leads-go-cold/).",
          items: [
            { value: "33%", label: "of law firms answered a prospective client's email (down from 40% in 2019)" },
            { value: "40%", label: "of law firms answered a prospective client's phone call (down from 56%)" },
            { value: "~7x", label: "more likely to qualify a web lead when contacted within an hour (all industries)" },
          ],
        },
      },
      {
        heading: "Live chat vs AI chatbot vs hybrid: which model fits your firm?",
        body: "Human-staffed live chat means trained agents answer in real time from a script your firm approves. Most firms buy it from a specialist vendor, priced in various ways, such as per chat, per lead or a monthly plan. Its strength is judgment with frightened or unusual visitors. Its weakness is that quality depends on who is on shift.\n\nAn AI chatbot answers from content you approve and asks the same intake questions every time, at any hour. Its risk is confident, wrong answers if it isn't tightly constrained, which is why the setup matters more than the model.\n\nA hybrid uses AI to greet visitors, answer simple factual questions and collect basic details, then hands off to a person for qualification, urgent matters and anything sensitive. Clio's 2024 research supports that split: per the 2Civility summary, 51% of prospective clients agreed that chatbots can be a helpful starting point for exploring legal options, while most preferred a human for complex matters.",
        visual: {
          kind: "compare",
          title: "Three ways to run law firm chat intake",
          caption: "Costs vary widely by vendor and volume, so compare quotes on the same basis: cost per qualified lead and cost per signed case.",
          columns: ["Human-staffed chat", "AI chatbot", "Hybrid"],
          highlight: 2,
          rows: [
            { label: "Coverage", values: ["24/7 if the vendor staffs it", "24/7", "24/7 AI, people on schedule or on call"] },
            { label: "Typical cost model", values: ["Per chat, per lead or monthly plan", "Setup plus usage", "Both, scaled to volume"] },
            { label: "Judgment with distressed visitors", values: ["Strong, if well trained", "Limited", "People handle the hard chats"] },
            { label: "Consistency", values: ["Varies by agent", "High, if constrained", "High on the scripted steps"] },
            { label: "Languages", values: ["Depends on staffing", "Many, with review", "AI plus bilingual staff"] },
            { label: "Main risk", values: ["Agent goes off script", "Wrong or invented answers", "Gaps at the handoff"] },
            { label: "Firm stays responsible", values: [true, true, true] },
          ],
        },
      },
      {
        heading: "What legal intake chat should and shouldn't do",
        body: "Decide what chat is for before you pick a tool. A good intake chat does administrative work quickly and leaves legal judgment to lawyers.\n\nIt should not tell anyone whether they have a case, estimate what a case is worth, interpret a statute of limitations, or advise what to say to police, an insurance adjuster or an immigration officer. It should not promise results or imply that a lawyer has reviewed the matter. And it should not collect the whole story before a conflict check, for reasons covered below. What it should do:",
        bullets: [
          "Greet the visitor, explain what chat can and can't do, and show the firm's disclaimer",
          "Collect contact details and the names of other parties for a conflict check",
          "Identify the practice area and location, and politely screen out matters the firm doesn't handle",
          "Record key dates, such as an accident, arrest or hearing, and flag them for attorney review",
          "Book a consultation, or promise a specific call-back time and keep it",
          "Route urgent matters to the on-call person",
          "Answer factual questions from approved content: hours, locations, languages spoken and how consultations work",
        ],
        highlight: "If the answer would change depending on the facts, it belongs to a lawyer. Chat can record the date of an accident or arrest; only an attorney should say what that date means for a deadline.",
      },
      {
        heading: "A sample law firm chat intake flow",
        body: "Here is a flow that works for most consumer practice areas. It is short on purpose: every extra question costs you visitors, and every extra fact collected before a conflict check adds risk. Aim for something a visitor can finish in a few minutes on a phone, with one hand, while upset.",
        visual: {
          kind: "steps",
          title: "Seven steps of a good intake chat",
          items: [
            { title: "Open with a greeting and a plain notice", body: "Say whether they're talking to a person or an automated assistant, that chat can't give legal advice, and that chatting doesn't make them a client. Ask them not to share confidential details yet." },
            { title: "Check for an emergency", body: "Is anyone in danger, in custody, or facing a court date or deadline in the next day or two? If so, switch to the urgent route." },
            { title: "Identify the matter and location", body: "Practice area plus county or city. Politely refer out matters the firm doesn't handle instead of collecting details you'll never use." },
            { title: "Collect conflict-check details", body: "Full name and contact details, plus the names of other people or companies involved: the other driver, spouse, employer, co-defendant or insurer." },
            { title: "Capture key dates, not the whole story", body: "When did it happen? Is there a hearing or deadline? One or two sentences about the situation is plenty until the conflict check clears." },
            { title: "Book or promise a call-back", body: "Offer consultation times from the real calendar, or a specific call-back window. Confirm by text or email so the visitor has it in writing." },
            { title: "Hand off cleanly", body: "Send the transcript and structured fields to your intake software, run the conflict check, and assign a named person to follow up." },
          ],
        },
      },
      {
        heading: "Opening scripts by practice area, in English and Spanish",
        body: "The opening message sets the tone and handles the legal housekeeping in one breath. These scripts are starting points for your own lawyers to edit, not approved language to paste in. Brackets mark what to customize.\n\nIn Houston, Spanish-language intake isn't optional. A large share of the region speaks Spanish at home, and people describing a crisis in their first language are more likely to finish the conversation. Staff Spanish chat with fluent speakers or have a fluent reviewer approve every automated answer, and make sure the follow-up call can happen in Spanish too. Offering a language nobody at the firm speaks creates a broken promise at the worst moment.",
        bullets: [
          "General opening: \"Hi, you've reached [Firm]. I can take a few details and book a consultation with one of our attorneys. I can't give legal advice in chat, and chatting doesn't make you a client of the firm. Please don't share confidential details yet. What can we help with?\"",
          "Personal injury: \"I'm sorry you're dealing with this. If anyone still needs medical help, please call 911 first. What was the date of the accident, where did it happen, and do you know the other driver's name?\"",
          "Family law: \"Are you and your children safe right now? If you're in danger, please call 911. So we can check that we're free to help, what are your full name and the name of your spouse or the other parent? Is a court date coming up?\"",
          "Criminal defense: \"Is someone in custody right now? If so, in which county? Please don't describe what happened here; an attorney will discuss that with you directly. What's the best number to reach you in the next hour?\"",
          "Immigration: \"Do you or a family member have a hearing, appointment or deadline coming up? Is anyone detained? Please don't send documents in chat; we'll explain how to share them securely once your consultation is booked.\"",
          "Spanish opening: \"Hola, gracias por comunicarse con [Firma]. Puedo tomar algunos datos y programar una consulta con uno de nuestros abogados. En este chat no podemos darle asesoría legal, y conversar con nosotros no lo convierte en cliente de la firma. Por favor, no comparta detalles confidenciales todavía. ¿En qué podemos ayudarle?\"",
        ],
        highlight: "Tell visitors whether they're talking to a person or an automated assistant. Letting a bot pass as a human, or a chat agent pass as an attorney, risks a misleading communication about the firm's services, which ABA Model Rule 7.1 prohibits.",
      },
      {
        heading: "After-hours intake and urgent legal matters",
        body: "After hours is where chat earns its keep, and where a weak setup does the most damage. Someone whose son was arrested at 11 PM, or who has a protective order hearing at 9 AM, can't wait for the morning inbox. Before launch, write down what counts as urgent in each practice area, who is on call and how they get notified. A simple routing rule set:",
        bullets: [
          "Danger or a medical emergency: tell the visitor to call 911 now; chat is not an emergency service",
          "Someone in custody: collect the person's name, the county or facility and a call-back number, then alert the on-call attorney or intake lead",
          "A hearing or deadline within about 48 hours: flag it as urgent and alert the on-call person, without telling the visitor what the deadline means",
          "Immigration detention or an imminent removal date: route to the immigration team's urgent line, if there is one",
          "Everything else: book the earliest consultation or promise a specific call-back time, such as \"by 10 AM tomorrow,\" in writing",
          "Matters the firm doesn't handle: say so kindly and point the person to a lawyer referral service, such as the local bar association's",
        ],
        highlight: "Never let chat promise a call that nobody is scheduled to make. An honest \"we'll call you at 9 AM\" beats a vague \"someone will be in touch\" that slips to the afternoon.",
      },
      {
        heading: "Conflict checks and confidentiality: ABA Model Rule 1.18",
        body: "ABA Model Rule 1.18, Duties to Prospective Client, is the ethics rule that matters most for chat intake. Under paragraph (a), a person who consults with a lawyer about the possibility of forming a client-lawyer relationship with respect to a matter is a prospective client. Under paragraph (b), even when no representation follows, the lawyer may not use or reveal what that person shared, except as Rule 1.9 would permit for a former client.\n\nThat creates two risks. The first is confidentiality: whatever a visitor types into your chat must be protected, whether or not you take the case. The second is disqualification. Under paragraph (c), receiving information that could be significantly harmful to the prospective client can bar the lawyer, and the lawyer's whole firm, from representing someone with materially adverse interests in the same or a substantially related matter, unless paragraph (d)'s conditions, such as informed consent confirmed in writing or timely screening, are met. Picture a chat that collects a detailed account of a divorce from someone whose spouse is already a client.\n\nComment [4] points to the fix: limit the initial consultation to only such information as reasonably appears necessary to decide whether to take the matter. For chat, that means names first, story later.\n\nComment [2] explains why the warning at the top of the chat matters. A consultation is likely to have occurred if a lawyer, in person or through advertising in any medium, specifically invites information about a potential representation without clear and reasonably understandable warnings and cautionary statements that limit the lawyer's obligations, and a person provides information in response. A chat window is exactly that kind of invitation. A chat disclaimer that does its job:",
        bullets: [
          "Appears before the visitor types, in plain language, and in Spanish too if you offer Spanish chat",
          "Says chatting doesn't create an attorney-client relationship and the firm doesn't represent them yet",
          "Says chat can't provide legal advice, and asks visitors not to share confidential details until the firm confirms it can help",
          "Tells them to call 911 in an emergency and not to rely on chat for deadlines",
          "Links to a privacy policy that explains how chat transcripts are stored",
        ],
        highlight: "A disclaimer limits expectations; it doesn't erase the duty. Under Rule 1.18(b), what a prospective client shares is protected either way, so the safest design is to collect less.",
      },
      {
        heading: "Proactive chat invitations and solicitation: ABA Rule 7.3 and Texas Rule 7.03",
        body: "Many chat tools can pop up an invitation after a visitor spends time on a page. Is that solicitation?\n\nUnder the ABA Model Rules as amended in August 2018, Rule 7.3(a) defines solicitation as a communication initiated by or on behalf of a lawyer or law firm that is directed to a specific person the lawyer knows or reasonably should know needs legal services in a particular matter, and that offers to provide legal services for that matter. Rule 7.3(b) prohibits soliciting professional employment by live person-to-person contact when a significant motive is the lawyer's or firm's pecuniary gain, with limited exceptions, such as contact with another lawyer or someone with a close personal or prior professional relationship.\n\nTwo comments speak directly to chat. Comment [1] says a communication is not a solicitation if it is directed to the general public, such as through a website, or if it is in response to a request for information. Comment [2] defines live person-to-person contact as \"in-person, face-to-face, live telephone and other real-time visual or auditory person-to-person communications where the person is subject to a direct personal encounter without time for reflection,\" and says it \"does not include chat rooms, text messages or other written communications that recipients may easily disregard.\" So under the model rule, text-based website chat that a visitor chooses to use generally falls on the permitted side. Rule 7.3(c) still bars soliciting anyone who has said they don't want it, and any coercion, duress or harassment.\n\nTexas is broader, which matters for Houston firms. Texas Rule 7.03 covers \"regulated telephone, social media, or other electronic contact,\" defined as communication initiated by a lawyer, or by someone acting on a lawyer's behalf, that involves communication in a live or electronically interactive manner, and Rule 7.03(b) bars soliciting non-clients that way, with narrow exceptions. Its comments, like the ABA's, say website communications to the general public and responses to requests for information are not solicitations. Other states adopt the model rules with changes, so check yours. Practical guardrails:",
        bullets: [
          "Show the same generic invitation to every visitor on a page, such as \"Questions? We can help you book a consultation,\" not prompts that presume someone's situation",
          "Make the invitation easy to close, and don't reopen it after a visitor dismisses it",
          "Don't let agents or bots press for a decision, run down other firms or invent urgency",
          "Never use chat details to start outbound calls or texts the visitor didn't ask for, and honor any request for no further contact",
        ],
      },
      {
        heading: "Chat vendors, supervision and per-lead fees: ABA Rules 5.3 and 7.2",
        body: "If you hire a live chat company, its agents are nonlawyers acting for your firm, and ABA Model Rule 5.3 applies. Partners and lawyers with comparable managerial authority must make reasonable efforts to ensure the firm has measures giving reasonable assurance that nonlawyers' conduct is compatible with the lawyers' professional obligations. Under paragraph (c), a lawyer can be responsible for a nonlawyer's conduct that would break the rules if the lawyer orders or ratifies it, or, as a manager or direct supervisor, knows of it in time to avoid or mitigate the consequences and fails to take reasonable remedial action. Comment [3] extends the reasonable-efforts duty to services outside the firm. In practice, supervise a chat vendor like your own receptionist: an approved script, training on what not to say, regular transcript review, and a contract covering confidentiality and data handling.\n\nPayment has its own rule. ABA Model Rule 7.2(b) says a lawyer shall not give anything of value to a person for recommending the lawyer's services, with exceptions that include paying the reasonable costs of permitted advertising. Comment [5] adds that a lawyer may pay others for generating client leads, such as Internet-based leads, as long as the lead generator does not recommend the lawyer, the payment is consistent with Rules 1.5(e) and 5.4, and its communications are consistent with Rule 7.1. That means not paying a lead generator that states, implies or creates a reasonable impression that it is recommending the lawyer, is making the referral without payment from the lawyer, or has analyzed a person's legal problems to pick the lawyer.\n\nA vendor that answers your own website chat under your name is closer to a service provider than a lead generator, but per-lead pricing is common, so read contracts with these rules in mind and avoid any arrangement that shares legal fees. In Texas, Rule 7.03(e) bars paying a non-lawyer for soliciting or referring prospective clients, apart from nominal gifts, while a comment permits paying for lead generation if the lead generator does not recommend the lawyer.",
      },
      {
        heading: "AI chatbots for law firms: ABA Formal Opinion 512 and Texas Opinion 705",
        body: "ABA Formal Opinion 512, issued July 29, 2024, applies the existing rules to generative AI. It says lawyers using these tools must fully consider their duties to provide competent representation, protect client information, communicate with clients, supervise employees and agents, advance only meritorious claims, ensure candor toward the tribunal and charge reasonable fees. A footnote also points to a Florida Bar opinion (24-1) that discusses generative AI chatbots under Florida's advertising rules, a reminder that what a website bot says can be judged as advertising.\n\nTexas has its own guidance. In February 2025 the Professional Ethics Committee for the State Bar of Texas issued Opinion 705 on generative AI. It concludes that lawyers should acquire basic technological competence before using any generative AI tool, ensure the tool does not imperil confidential client information, always verify the accuracy of its responses, and not charge clients for the time \"saved\" by using it. It also says lawyers cannot blindly rely on answers given by generative AI tools.\n\nThe points in Opinion 512 that matter most for an intake chatbot:",
        bullets: [
          "Competence (Rule 1.1): lawyers need a reasonable understanding of an AI tool's capabilities and limitations. The opinion warns that some tools are prone to \"hallucinations,\" plausible responses with no basis in fact, and cites a Stanford study that found leading legal research AI tools hallucinated between 17% and 33% of the time",
          "No AI-only advice: lawyers may not leave it to generative AI tools alone to offer legal advice to clients",
          "Confidentiality (Rules 1.6 and 1.18): lawyers must evaluate the risk that information entered into an AI tool will be disclosed to or accessed by others; for self-learning tools, the opinion concludes that informed client consent is required before inputting information relating to a representation",
          "Supervision (Rules 5.1 and 5.3): managerial lawyers must set clear AI-use policies, and firms using outside providers should check vendor security, data retention and breach notification",
          "Communication and fees (Rules 1.4 and 1.5): disclose AI practices if a client asks, bill actual time, and don't charge clients to learn a tool you'll use regularly",
        ],
        highlight: "For intake, the safe design follows from all of this: the bot answers only from a short library of firm-approved answers, collects structured intake fields, says \"let me get a person for that\" when a question falls outside its library, and never improvises about the law.",
        visual: {
          kind: "triad",
          title: "Three guardrails for a law firm chatbot",
          center: "Firm-supervised AI",
          items: [
            { title: "Approved answers only", body: "The bot draws on a reviewed library of facts about the firm: hours, practice areas, locations, languages and how consultations work. No open-ended legal answers." },
            { title: "Human handoff", body: "Anything urgent, emotional, unusual or legal goes to a person, with the conversation so far attached so nobody has to ask twice." },
            { title: "Logged and reviewed", body: "Every conversation is stored securely and sampled weekly by someone accountable, and wrong answers are fixed in the library." },
          ],
        },
      },
      {
        heading: "Chat transcript security, retention and CRM integration",
        body: "A chat transcript is often the first record of a prospective client's matter, and under Rule 1.18 it deserves the same care as other confidential information. As Opinion 512 notes, lawyers must make reasonable efforts to prevent the inadvertent or unauthorized disclosure of, or unauthorized access to, information relating to a representation. Set a written retention rule with counsel instead of inheriting a vendor's default; transcripts from declined or conflicted inquiries may still matter for future conflict checks.\n\nChat is only as good as what happens next. The transcript and its structured fields (parties, practice area, location, key dates, urgency, language) should flow into your intake system automatically, not be retyped from an email. Many firms use legal intake software such as Clio Grow or Lawmatics, or a general-purpose CRM; connections are usually possible through a native integration, an API or an automation tool, but confirm what your tools support. The goal is one record per inquiry that triggers the conflict check, assigns an owner and starts the follow-up clock. Intake routing is one of the [business processes most worth automating with AI](/blog/business-processes-to-automate-with-ai).\n\nWhen we build chat assistants, our standard practices are access controls, encryption, enterprise AI services that don't train on your data, and human review where accuracy matters. Whoever runs your chat, ask:",
        bullets: [
          "Where are transcripts stored, who can access them, and is that access logged?",
          "Is data encrypted in transit and at rest?",
          "Does any AI provider involved use your chat data to train its models?",
          "Can you set the retention period, and export and delete everything when the contract ends?",
          "Will you be notified of a breach, or of a subpoena or other demand for your data?",
          "Who at the vendor reads transcripts for quality review, and are they bound by confidentiality agreements?",
        ],
      },
      {
        heading: "How to choose a law firm chat setup, and the metrics that prove it works",
        body: "Start with your own numbers, not a vendor demo. Pull a month of inquiries and look at when they arrive, how long they wait for a reply and how many become consultations. If many arrive after hours or wait hours for an answer, chat is worth testing.\n\nThen choose a route. A staffed chat service is the fastest way to round-the-clock human coverage without hiring. An off-the-shelf legal chatbot launches quickly, but check how tightly you can control its answers. A custom AI assistant takes longer but gives you control of the approved answers, intake fields, handoff rules, Spanish flows and integrations. Many firms land on a hybrid.\n\nCardinal builds the AI side. Our [AI and automation services](/services/ai-automation) start with an AI Opportunity Assessment from $1,500; automation builds run $4,000 to $12,000 per build, and AI programs start at $15,000. Our [AI quick start](/start/ai) is the fastest way to describe your intake, and our guide to [adding an AI assistant to your website](/blog/ai-assistant-for-your-website) covers costs, risks and ROI. Chat only works if people reach your site, so see the companion guides on [law firm website design](/blog/law-firm-website-design) and [SEO for law firms](/blog/seo-for-law-firms), or our [Houston law firm websites](/houston-law-firm-website-design) page.\n\nTrack these monthly:",
        bullets: [
          "Chats started, as a share of website visitors",
          "Qualified leads: chats in a practice area and location you serve that clear the conflict check",
          "Consultations booked from chat, and show-up rate",
          "Signed cases attributed to chat",
          "Cost per signed case: total chat cost (vendor fees, or build and usage costs) divided by signed cases",
          "Response time: to the first chat reply, and from chat to a human call-back",
          "Escalations and corrections: how often chat needed a person or an answer had to be fixed",
        ],
        highlight: "This guide is general information, not legal advice. Ethics rules vary by state and change over time, so confirm the current text of your state's rules and talk to your ethics counsel or your state bar's ethics resources before launching chat intake.",
        visual: {
          kind: "flags",
          title: "Chat vendor green flags and red flags",
          green: [
            "You approve every script and automated answer",
            "Visitors are told whether they're talking to a person or a bot",
            "Conflict-check names are collected before case details",
            "Written data terms: encryption, access controls, retention you control, no training on your data",
            "Real-time alerts and routing for urgent matters",
            "Transcripts and fields go straight into your intake system",
            "Fluent Spanish-speaking agents, or Spanish content reviewed by a fluent speaker",
          ],
          red: [
            "Agents or bots that tell visitors whether they have a case",
            "Pricing tied to a share of your legal fees",
            "A vendor that also tells consumers it recommends or matches lawyers",
            "No way to review transcripts or audit what was said",
            "Vague answers about where data is stored and who can see it",
            "Guaranteed conversion lifts with no explanation of how they're measured",
            "Pop-ups that reopen after visitors close them",
          ],
        },
      },
    ],
    cta: "Planning live chat or AI intake for your firm? We'll help you design a compliant setup: approved answers, conflict-safe intake questions, human handoff and a clean connection to your intake software. Tell us how your intake works today and we'll map what to automate first.",
  },
};

export default article;
