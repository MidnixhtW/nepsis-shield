import { useMemo, useRef, useState } from "react";
import { format, differenceInCalendarDays } from "date-fns";
import { Link, useNavigate } from "react-router";
import { ExternalLink, Spinner } from "@/components/icons";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { MY_PATRONS, nextFeast, ocaLivesUrl, patronForDay, type MyPatron } from "@/content/myPatrons";
import { GuideRequestError, askGuideServer, storeGuideCode, storedGuideCode, type GuideTurn } from "@/lib/guideClient";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { lockPhilokaliaGuide } from "@/lib/philokaliaUnlock";
import { toast } from "sonner";
import { PageContainer } from "@/components/app/PageContainer";
import { PageHead } from "@/components/app/PageHead";
import { cn } from "@/lib/utils";
import css from "./PhilokaliaGuide.module.css";

type Message = {
  role: "user" | "guide";
  text: string;
};

type PromptCard = {
  title: string;
  body: string;
};

type GuideSource = {
  title: string;
  url: string;
  note: string;
  tags: string[];
};

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

const sources: GuideSource[] = [
  {
    title: "OCA: The Orthodox Faith",
    url: "https://www.oca.org/orthodoxy/the-orthodox-faith",
    note: "Core catechetical library: doctrine, Scripture, worship, spirituality, sacraments, and Church life.",
    tags: ["catechism", "doctrine", "learn", "orthodox", "faith", "sacraments", "scripture"],
  },
  {
    title: "OCA: Questions & Answers",
    url: "https://www.oca.org/questions",
    note: "Pastoral explanations on fasting, confession, worship, parish life, family questions, and newcomer concerns.",
    tags: ["question", "fast", "confession", "worship", "parish", "new", "catechumen"],
  },
  {
    title: "OCA: Prayers",
    url: "https://www.oca.org/orthodoxy/prayers",
    note: "Public prayers that teach the Church’s language of repentance, daily prayer, thanksgiving, and intercession.",
    tags: ["prayer", "pray", "repentance", "psalm", "rule"],
  },
  {
    title: "OCA: Daily Readings",
    url: "https://www.oca.org/readings",
    note: "Daily Scripture and saints for keeping learning tied to the Church calendar.",
    tags: ["read", "scripture", "bible", "saints", "calendar", "daily"],
  },
  {
    title: "Antiochian Orthodox Christian Archdiocese",
    url: "https://www.antiochian.org/",
    note: "Canonical Orthodox jurisdiction with introductory teaching and parish resources.",
    tags: ["antiochian", "learn", "new", "catechumen", "orthodox"],
  },
  {
    title: "Greek Orthodox Archdiocese of America",
    url: "https://www.goarch.org/",
    note: "Canonical Orthodox church body with educational and liturgical resources.",
    tags: ["goarch", "greek", "learn", "new", "catechism", "orthodox"],
  },
  {
    title: "Assembly of Canonical Orthodox Bishops: Parish Directory",
    url: "https://www.assemblyofbishops.org/directories/parishes/",
    note: "Canonical Orthodox parish directory for finding churches across North America.",
    tags: ["parish", "church", "directory", "communion", "oca", "find"],
  },
  {
    title: "ROCOR: Orthodox Christian Resources",
    url: "https://www.synod.com/synod/engdocuments/enart_resources.html",
    note: "Traditional Orthodox teaching and resources from ROCOR.",
    tags: ["rocor", "traditional", "learn", "prayer", "orthodox"],
  },
];

const promptCards: PromptCard[] = [
  {
    title: "Prayer",
    body: "I keep failing at prayer. Give me a small Orthodox rule that is humble and realistic.",
  },
  {
    title: "Catechumen path",
    body: "I am new or becoming a catechumen. What should I learn first without getting overwhelmed?",
  },
  {
    title: "Mercy",
    body: "Give me one quiet act of mercy for today, not something performative.",
  },
  {
    title: "Confession",
    body: "Help me prepare for confession with repentance, not shame or self-hatred.",
  },
  {
    title: "Sources",
    body: "Point me to trustworthy Orthodox catechism sources from the OCA and churches in communion.",
  },
];

function relatedSources(input: string) {
  const q = input.toLowerCase();
  const matched = sources.filter((source) => source.tags.some((tag) => q.includes(tag)));
  return (matched.length ? matched : sources.slice(0, 4)).slice(0, 4);
}

function includesAny(input: string, terms: string[]) {
  return terms.some((term) => input.includes(term));
}

function sourceLine(input: string) {
  return relatedSources(input)
    .slice(0, 2)
    .map((source) => source.title)
    .join(" and ");
}

function guideResponse(input: string) {
  const q = input.toLowerCase();
  const sourcesToCheck = sourceLine(input);
  const priestReminder = "Please confirm important spiritual counsel with your priest.";

  if (includesAny(q, ["suicide", "self harm", "self-harm", "hurt myself", "abuse", "danger", "emergency"])) {
    return `If there is immediate danger, abuse, self-harm, or a medical emergency, seek local emergency help now and contact trusted people near you. Do not try to carry that alone or handle it only through an app.\n\nAfter safety is addressed, bring the matter plainly to your priest and, where needed, qualified local professionals. Orthodox spiritual life is not opposed to practical protection, medical care, or asking for help.\n\n${priestReminder}`;
  }

  if (includesAny(q, ["confession", "confess", "shame", "guilt", "repent"])) {
    return `Prepare for confession simply: pray Psalm 50/51, ask God to show you the truth and do not despair, and write a short plain list of sins without long explanations or self-defense.\n\nRepentance is not self-hatred. It is returning to Christ with honesty, humility, and hope. If you feel crushed by shame, keep the preparation shorter and more concrete: what happened, what pattern you see, and what mercy you need.\n\nStart with ${sourcesToCheck} for trustworthy Orthodox background on repentance, confession, and parish life.\n\n${priestReminder}`;
  }

  if (includesAny(q, ["pray", "prayer", "rule", "jesus prayer", "distracted", "failing"])) {
    return `Begin smaller than your ambition. A humble rule might be: the Trisagion prayers, the Lord’s Prayer, one short Psalm or Gospel reading, and a few minutes of the Jesus Prayer. Keep it every day.\n\nWhen distracted, return to the prayer. Do not judge prayer by emotion, length, novelty, or intensity. What matters is faithfulness before God.\n\nFor grounding, start with ${sourcesToCheck}, especially the Church’s public prayers and basic catechesis.\n\n${priestReminder}`;
  }

  if (includesAny(q, ["fast", "fasting", "food", "lent", "wednesday", "friday"])) {
    return `Treat fasting as obedience and mercy, not as a private athletic achievement. Keep the fast your parish gives you, avoid judging others, and do not turn food into anxiety or pride.\n\nIf you are new, ill, pregnant, recovering, very young, elderly, or under medical constraints, ask for guidance rather than inventing strict rules. The Orthodox fast is received in the Church, not self-designed from internet fragments.\n\nCheck ${sourcesToCheck} for basic Orthodox teaching and pastoral explanations.\n\n${priestReminder}`;
  }

  if (includesAny(q, ["catechumen", "new", "convert", "learn", "orthodox", "catechism", "doctrine"])) {
    return `Do not try to learn Orthodoxy by consuming everything at once. Begin with the Creed, the Divine Liturgy, basic prayer, Scripture as read in the Church, and regular attendance at one parish.\n\nA good path is: attend services, ask questions respectfully, read one catechetical source slowly, and practice one concrete act of obedience or mercy each week. Avoid online arguments; they often train the passions more than the heart.\n\nStart with ${sourcesToCheck}; the OCA’s The Orthodox Faith is especially useful for first foundations.\n\n${priestReminder}`;
  }

  if (includesAny(q, ["mercy", "charity", "help", "serve", "poor", "forgive"])) {
    return `Choose one quiet act of mercy today: pray for someone who irritates you, help at home without announcing it, give privately, or apologize plainly where you have wounded someone.\n\nMercy should make the heart softer, not more proud. Keep it hidden when possible, and let it interrupt your comfort in a small concrete way.\n\nFor Orthodox grounding, check ${sourcesToCheck} and keep mercy tied to prayer, repentance, and parish life.\n\n${priestReminder}`;
  }

  if (includesAny(q, ["source", "sources", "oca", "goarch", "antiochian", "rocor", "parish", "church", "directory"])) {
    return `For trustworthy Orthodox learning, start with the OCA's The Orthodox Faith for catechesis, OCA Questions & Answers for pastoral topics, OCA Prayers for the Church’s language of prayer, and OCA Daily Readings for Scripture with the Church calendar.\n\nYou can also compare introductory resources from canonical churches, including the Antiochian Archdiocese, GOARCH, and ROCOR. To find a parish, use the Assembly of Canonical Orthodox Bishops parish directory.\n\nRead slowly and locally: one parish, one priest, one source family, one next faithful step.\n\n${priestReminder}`;
  }

  return `I would handle this with a simple Orthodox pattern: pray briefly, say plainly what worries you, avoid dramatic conclusions, and take one concrete faithful step today. The spiritual life is usually healed by steadiness: repentance, humility, Scripture with the Church, confession, mercy, and parish life.\n\nFor sources, start with ${sourcesToCheck}. Read slowly and prefer the guidance of your own parish over scattered online opinions.\n\nIf this question involves a major life decision, a serious sin pattern, family conflict, mental health, or strict fasting, do not settle it alone in an app. Bring it into confession or pastoral conversation.\n\n${priestReminder}`;
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className={css.sectionCard}>
      <h2 className={css.sectionTitle}>{title}</h2>
      {children}
    </Card>
  );
}

function CalmNote({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <p className={css.noteTitle}>{title}</p>
      <p className={cn(css.text, css.noteText)}>{body}</p>
    </div>
  );
}

function feastLine(patron: MyPatron, today: Date) {
  const feast = nextFeast(patron, today);
  const days = differenceInCalendarDays(feast, today);
  if (days === 0) return "His feast is today";
  return `Feast ${format(feast, "MMMM d")}, in ${days} day${days === 1 ? "" : "s"}`;
}

function PatronDetail({ patron, today }: { patron: MyPatron; today: Date }) {
  return (
    <div className={css.patronDetail}>
      <p className={css.patronLife}>{patron.life}</p>
      <blockquote className={css.quote}>
        <p className={css.quoteLine}>"{patron.line}"</p>
        <p className={cn(css.quiet, css.quoteSource)}>{patron.lineSource}</p>
      </blockquote>
      <p><span className={css.strong}>Today: </span>{patron.practice}</p>
      <p className={cn("scripture-text", css.patronPrayer)}>{patron.prayer}</p>
      <a
        href={ocaLivesUrl(nextFeast(patron, today))}
        target="_blank"
        rel="noopener noreferrer"
        className={css.patronLink}
      >
        His life and hymns on his feast (OCA) <ExternalLink />
      </a>
    </div>
  );
}

function PatronShelf() {
  const today = useMemo(() => new Date(), []);
  const { patron, isFeast } = patronForDay(today);
  return (
    <div className={css.stack}>
      <SectionCard title={isFeast ? "Feast of your patron" : "Today's patron"}>
        <p className={css.patronName}>{patron.name}</p>
        <p className={css.quiet}>{patron.title}, {feastLine(patron, today)}</p>
        <div className={css.patronBody}>
          <PatronDetail patron={patron} today={today} />
        </div>
      </SectionCard>
      <SectionCard title="Your patrons">
        <Accordion type="single" collapsible>
          {MY_PATRONS.map((item) => (
            <AccordionItem key={item.id} value={item.id} className={css.patronItem}>
              <AccordionTrigger className={css.patronTrigger}>
                <span>
                  <span className={css.patronItemName}>{item.name}</span>
                  <span className={css.patronItemFeast}>{feastLine(item, today)}</span>
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <PatronDetail patron={item} today={today} />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </SectionCard>
    </div>
  );
}

const GREETING_CONNECTED = "Peace be with you. Ask plainly. Answers come from Claude, guided to speak from Scripture and the Fathers. Bring anything weighty to your priest.";
const GREETING_OFFLINE = "Peace be with you. Ask plainly; this guide will answer from its built-in Orthodox source notes.";

export default function PhilokaliaGuide() {
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [code, setCode] = useState(storedGuideCode);
  const [codeDraft, setCodeDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => [
    { role: "guide", text: storedGuideCode() ? GREETING_CONNECTED : GREETING_OFFLINE },
  ]);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const sourceSuggestions = useMemo(() => relatedSources(input || messages[messages.length - 1]?.text || ""), [input, messages]);

  async function askGuide(text = input) {
    const trimmed = text.trim();
    if (!trimmed || thinking) return;
    const asked: Message[] = [...messages, { role: "user", text: trimmed }];
    setMessages(asked);
    setInput("");

    if (!code) {
      setMessages([...asked, { role: "guide", text: guideResponse(trimmed) }]);
      return;
    }

    setThinking(true);
    try {
      const turns: GuideTurn[] = asked.slice(1).map((m) => ({ role: m.role === "guide" ? "assistant" : "user", content: m.text }));
      const answer = await askGuideServer(code, turns);
      setMessages([...asked, { role: "guide", text: answer }]);
    } catch (error) {
      const status = error instanceof GuideRequestError ? error.status : 0;
      if (status === 401) forgetCode();
      const why = error instanceof Error ? error.message : "The guide could not answer just now.";
      setMessages([...asked, { role: "guide", text: `${why} From the built-in notes instead:\n\n${guideResponse(trimmed)}` }]);
    } finally {
      setThinking(false);
    }
  }

  function connect() {
    const next = codeDraft.trim();
    if (!next) return;
    storeGuideCode(next);
    setCode(next);
    setCodeDraft("");
    toast.success("Guide connected on this device.");
  }

  function forgetCode() {
    storeGuideCode("");
    setCode("");
  }

  function startVoice() {
    const SpeechRecognitionCtor =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ||
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      toast.error("Voice dictation is not available in this browser.");
      return;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) setInput((prev) => [prev, transcript].filter(Boolean).join(" "));
    };
    recognition.onend = () => setListening(false);
    recognition.start();
    recognitionRef.current = recognition;
    setListening(true);
  }

  function stopVoice() {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setListening(false);
  }

  function hideGuide() {
    lockPhilokaliaGuide();
    toast.success("Philokalia Guide hidden again.");
    navigate("/today");
  }

  return (
    <PageContainer width="wide">
      <PageHead
        title="Philokalia Guide"
        actions={
          <>
            <Button asChild variant="outline" size="sm"><Link to="/today">Today</Link></Button>
            <Button type="button" variant="outline" size="sm" onClick={hideGuide}>Hide again</Button>
          </>
        }
      />

      <div className={css.layout}>

          <Tabs defaultValue="ask" className={css.tabs}>
            <TabsList className={css.tabList}>
              <TabsTrigger value="ask" className={css.tab}>Ask</TabsTrigger>
              <TabsTrigger value="patrons" className={css.tab}>Patrons</TabsTrigger>
              <TabsTrigger value="sources" className={css.tab}>Sources</TabsTrigger>
              <TabsTrigger value="rule" className={css.tab}>Rule</TabsTrigger>
            </TabsList>

            <TabsContent value="ask" className={css.tabPanel}>
              <div className={css.stack}>
                <SectionCard title="Ask Philokalia Guide">
                  <div className={css.messages}>
                    {messages.map((message, index) => (
                      <div
                        key={`${message.role}-${index}`}
                        className={cn(css.message, message.role !== "guide" && css.messageMine)}
                      >
                        <p className={css.speaker}>
                          {message.role === "guide" ? "Philokalia Guide" : "You"}
                        </p>
                        <p className={css.messageText}>{message.text}</p>
                      </div>
                    ))}
                    {thinking ? (
                      <p role="status" className={cn(css.quiet, css.thinking)}>
                        <Spinner className={css.spinner} /> The guide is answering…
                      </p>
                    ) : null}
                  </div>

                  <div className={css.composer}>
                    <Textarea
                      value={input}
                      onChange={(event) => setInput(event.target.value)}
                      placeholder="Ask about prayer, catechism, OCA sources, fasting, confession, parish life, or mercy…"
                      className={css.question}
                    />
                    <div className={css.actions}>
                      <Button type="button" onClick={() => void askGuide()} disabled={thinking}>
                        Ask
                      </Button>
                      <Button type="button" variant="outline" className={css.softBorder} onClick={listening ? stopVoice : startVoice}>
                        {listening ? "Stop" : "Dictate"}
                      </Button>
                    </div>
                  </div>
                </SectionCard>

                <SectionCard title={code ? "Guide connected" : "Connect the guide"}>
                  {code ? (
                    <div className={css.connected}>
                      <p>Questions go to Claude through your site. The access code is kept on this device only.</p>
                      <Button type="button" variant="outline" size="sm" onClick={forgetCode}>Forget code</Button>
                    </div>
                  ) : (
                    <form
                      className={css.connectForm}
                      onSubmit={(event) => {
                        event.preventDefault();
                        connect();
                      }}
                    >
                      <p className={css.quiet}>Enter the access code you set as GUIDE_ACCESS_CODE on Vercel. Until then, answers come from the built-in notes.</p>
                      <div className={css.codeRow}>
                        <Input
                          type="password"
                          autoComplete="off"
                          value={codeDraft}
                          onChange={(event) => setCodeDraft(event.target.value)}
                          placeholder="Access code"
                          aria-label="Guide access code"
                          className={css.codeInput}
                        />
                        <Button type="submit">Connect</Button>
                      </div>
                    </form>
                  )}
                </SectionCard>

                <SectionCard title="Quiet prompts">
                  <div className={css.links}>
                    {promptCards.map((card) => (
                      <button
                        key={card.title}
                        type="button"
                        onClick={() => void askGuide(card.body)}
                        className={cn(css.linkRow, css.prompt)}
                      >
                        <span className={css.linkTitle}>{card.title}</span>
                        <span className={css.linkNote}>{card.body}</span>
                      </button>
                    ))}
                  </div>
                </SectionCard>
              </div>
            </TabsContent>

            <TabsContent value="patrons" className={css.tabPanel}>
              <PatronShelf />
            </TabsContent>

            <TabsContent value="sources" className={css.tabPanel}>
              <SectionCard title="Source-based Orthodox learning">
                <p className={css.text}>
                  Start with OCA catechesis, OCA Questions & Answers, OCA Prayers, and OCA Daily Readings. Compare introductory resources from canonical Orthodox jurisdictions, and bring important questions to your priest.
                </p>
                <div className={cn(css.links, css.linksSpaced)}>
                  {sources.map((source) => (
                    <a
                      key={source.url}
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={css.linkRow}
                    >
                      <span className={cn(css.linkTitle, css.linkTitleRow)}>
                        {source.title}
                        <ExternalLink className={css.iconQuiet} />
                      </span>
                      <span className={css.linkNote}>{source.note}</span>
                    </a>
                  ))}
                </div>
              </SectionCard>
            </TabsContent>

            <TabsContent value="rule" className={css.tabPanel}>
              <SectionCard title="A sober rule of use">
                <div className={css.ruleGrid}>
                  <CalmNote title="Pray first" body="Begin with the Jesus Prayer or Psalm 50/51 before asking a question." />
                  <CalmNote title="Keep it short" body="Ask one concrete question. Avoid endless browsing or spiritual curiosity." />
                  <CalmNote title="Confirm locally" body="Let your priest help shape fasting, confession, parish practice, and spiritual discipline." />
                  <CalmNote title="Choose mercy" body="End with one small act of repentance, gratitude, forgiveness, or service." />
                </div>
              </SectionCard>
            </TabsContent>
          </Tabs>

          <div className={css.aside}>
            <SectionCard title="Suggested sources">
              <div className={css.links}>
                {sourceSuggestions.map((source) => (
                  <a
                    key={source.url}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(css.linkRow, css.suggestion)}
                  >
                    <span className={css.strong}>{source.title}</span>
                    <span className={css.linkNote}>{source.note}</span>
                  </a>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Pastoral guardrail">
              <p className={css.text}>
                This page is a study and watchfulness aid. It does not replace confession, parish life, pastoral counsel, emergency help, or clinical care.
              </p>
            </SectionCard>
          </div>
        </div>
    </PageContainer>
  );
}
