import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { Check, Trash } from "@/components/icons";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  GROUPS_CHANGED_EVENT,
  GroupServiceError,
  addRequest,
  closeGroup,
  createGroup,
  fetchGroup,
  forgetGroup,
  getSavedGroups,
  inviteLink,
  joinGroup,
  markPrayed,
  removeRequest,
  rememberGroup,
  type GroupView,
  type SavedGroup,
} from "@/lib/prayerGroups";
import { useCopied } from "@/hooks/useCopied";
import { toast } from "sonner";
import { classes } from "@/lib/classes";
import { toastUndo } from "@/lib/undoToast";
import css from "./PrayerGroups.module.css";

const MAX_REQUEST = 280;

function useSavedGroups() {
  const [groups, setGroups] = useState<SavedGroup[]>(getSavedGroups);
  useEffect(() => {
    const refresh = () => setGroups(getSavedGroups());
    window.addEventListener(GROUPS_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(GROUPS_CHANGED_EVENT, refresh);
  }, []);
  return groups;
}

function errorText(error: unknown) {
  return error instanceof GroupServiceError ? error.message : "Prayer groups need a signal, and the server did not answer. Everything else still works offline.";
}

// Opens the share sheet, or copies the invite where there is none. True when it was copied.
async function shareInvite(group: { id: string; name: string }) {
  const url = inviteLink(group.id);
  const text = `Pray with me in "${group.name}" on Nepsis Shield.`;
  try {
    if (navigator.share) {
      await navigator.share({ title: group.name, text, url });
      return false;
    }
    await navigator.clipboard.writeText(`${text} ${url}`);
    return true;
  } catch (error) {
    if ((error as Error)?.name !== "AbortError") toast.error("Couldn't open sharing on this device.");
    return false;
  }
}

function PrivacyNote() {
  return (
    <p className={css.privacy}>
      <span>
        Anyone with a group's link can join it and read it. Our server keeps the group's name, the requests you add, and the days you mark prayer, each with the first name you choose. Requests are deleted after 30 days, and a group left unused for 90 days is deleted.{" "}
        <Link to="/privacy-policy" className={css.inlineLink}>Privacy Policy</Link>
      </span>
    </p>
  );
}

// Prayer requests can show a person's faith and health, so nothing is sent until the person agrees.
function ConsentCheck({ id, checked, onChange, invalid }: { id: string; checked: boolean; onChange: (checked: boolean) => void; invalid?: boolean }) {
  return (
    <div className={css.consent}>
      <Checkbox id={id} checked={checked} onCheckedChange={(value) => onChange(value === true)} className={css.consentBox} required aria-required aria-invalid={invalid || undefined} />
      <Label htmlFor={id} className={css.consentLabel}>
        I agree that the group's name, my first name, and the requests and prayer marks I add are kept on the Nepsis Shield server and shown to
        anyone with the group's link, as the{" "}
        <Link to="/privacy-policy" className={css.inlineLink}>Privacy Policy</Link> explains. I am 13 or
        older and will follow the{" "}
        <Link to="/terms" className={css.inlineLink}>Terms of Use</Link>.
      </Label>
    </div>
  );
}

// Pray together: small private groups that share prayer requests and see who has prayed today.
export function PrayerGroups() {
  const groups = useSavedGroups();
  const [params, setParams] = useSearchParams();
  const joinId = params.get("join");
  const openId = params.get("group");
  const open = groups.find((group) => group.id === openId) ?? null;

  function setParam(name: string, value: string | null) {
    const next = new URLSearchParams(params);
    next.delete("join");
    next.delete("group");
    if (value) next.set(name, value);
    setParams(next);
  }

  if (joinId && !groups.some((group) => group.id === joinId)) {
    return <JoinGroup id={joinId} onJoined={(id) => setParam("group", id)} onCancel={() => setParam("join", null)} />;
  }
  if (open) return <GroupDetail group={open} onBack={() => setParam("group", null)} />;

  return (
    <div className={css.page}>
      <Card className={css.card}>
        <p className={css.text}>
          Make a small group for your family, parish, unit or friends. Share prayer requests, and see who has prayed today. There are no accounts and no feed.
        </p>
      </Card>

      {groups.length ? (
        <div className={css.groups}>
          {groups.map((group) => (
            <Card key={group.id} className={css.group}>
              <h2 className={css.cardTitle}>{group.name}</h2>
              <p className={css.meta}>You pray here as {group.memberName}{group.adminKey ? ", you started this group" : ""}</p>
              <Button type="button" variant="outline" className={css.openButton} onClick={() => setParam("group", group.id)}>
                Open {group.name}
              </Button>
            </Card>
          ))}
        </div>
      ) : null}

      <CreateGroup onCreated={(group) => setParam("group", group.id)} />
      <PrivacyNote />
    </div>
  );
}

type Missing = "group" | "member" | "consent" | null;

const MISSING_TEXT = {
  group: "Add a name for the group.",
  member: "Add the first name the group will see.",
  consent: "Tick the box above to agree before you go on.",
} as const;

function CreateGroup({ onCreated }: { onCreated: (group: SavedGroup) => void }) {
  const [name, setName] = useState("");
  const [memberName, setMemberName] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [missing, setMissing] = useState<Missing>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    // The button stays enabled so a keyboard can reach it; pressing it with a gap says what is missing.
    const gap = !name.trim() ? "group" : !memberName.trim() ? "member" : !agreed ? "consent" : null;
    setMissing(gap);
    if (gap) {
      setProblem(MISSING_TEXT[gap]);
      document.getElementById(gap === "group" ? "group-name" : gap === "member" ? "group-member-name" : "group-create-consent")?.focus();
      return;
    }
    setBusy(true);
    setProblem(null);
    try {
      const group = await createGroup(name, memberName);
      onCreated(group);
    } catch (error) {
      setProblem(`${errorText(error)} Your group was not created. Try again when you have a signal.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className={css.card}>
      <h2 className={css.cardTitle}>Start a group</h2>
      <form className={css.createForm} noValidate onSubmit={(event) => void submit(event)}>
        <div className={css.field}>
          <Label htmlFor="group-name">Group name</Label>
          <Input id="group-name" value={name} maxLength={60} required aria-required aria-invalid={missing === "group" || undefined} placeholder="Our family" onChange={(event) => setName(event.target.value)} />
        </div>
        <div className={css.field}>
          <Label htmlFor="group-member-name">First name</Label>
          <Input id="group-member-name" value={memberName} maxLength={40} required aria-required aria-invalid={missing === "member" || undefined} autoComplete="given-name" onChange={(event) => setMemberName(event.target.value)} />
        </div>
        <ConsentCheck id="group-create-consent" checked={agreed} onChange={setAgreed} invalid={missing === "consent"} />
        {problem ? <p id="group-create-problem" className={css.problem} role="alert">{problem}</p> : null}
        <Button type="submit" className={css.fit} disabled={busy} aria-describedby={problem ? "group-create-problem" : undefined}>
          Create group
        </Button>
      </form>
    </Card>
  );
}

function JoinGroup({ id, onJoined, onCancel }: { id: string; onJoined: (id: string) => void; onCancel: () => void }) {
  const [memberName, setMemberName] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const [missing, setMissing] = useState<Missing>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const gap = !memberName.trim() ? "member" : !agreed ? "consent" : null;
    setMissing(gap);
    if (gap) {
      setProblem(MISSING_TEXT[gap]);
      document.getElementById(gap === "member" ? "join-member-name" : "group-join-consent")?.focus();
      return;
    }
    setBusy(true);
    setProblem(null);
    try {
      const group = await joinGroup(id, memberName);
      onJoined(group.id);
    } catch (error) {
      setProblem(
        error instanceof GroupServiceError && error.status === 404
          ? "This invite link no longer opens a group. It may have been closed, or the link was cut short. Ask for a new link."
          : `${errorText(error)} You have not joined yet. Try again when you have a signal.`,
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className={classes(css.card, css.join)}>
      <div>
        <h2 className={css.viewTitle}>Join a prayer group</h2>
        <p className={css.joinIntro}>Someone invited you to pray with them. Choose the first name the group will see.</p>
      </div>
      <form className={css.joinForm} noValidate onSubmit={(event) => void submit(event)}>
        <div className={css.field}>
          <Label htmlFor="join-member-name">First name</Label>
          <Input id="join-member-name" value={memberName} maxLength={40} required aria-required aria-invalid={missing === "member" || undefined} autoComplete="given-name" onChange={(event) => setMemberName(event.target.value)} />
        </div>
        <ConsentCheck id="group-join-consent" checked={agreed} onChange={setAgreed} invalid={missing === "consent"} />
        {problem ? <p id="group-join-problem" className={css.problem} role="alert">{problem}</p> : null}
        <div className={css.actions}>
          <Button type="submit" disabled={busy} aria-describedby={problem ? "group-join-problem" : undefined}>Join group</Button>
          <Button type="button" variant="ghost" onClick={onCancel}>Not now</Button>
        </div>
      </form>
      <PrivacyNote />
    </Card>
  );
}

function GroupDetail({ group, onBack }: { group: SavedGroup; onBack: () => void }) {
  const [view, setView] = useState<GroupView | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setView(await fetchGroup(group.id, group.memberId));
      setProblem(null);
    } catch (error) {
      setProblem(errorText(error));
    }
  }, [group.id, group.memberId]);

  useEffect(() => {
    void load();
  }, [load]);

  const [copied, markCopied] = useCopied();

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    try {
      await action();
      await load();
      return true;
    } catch (error) {
      toast.error(errorText(error));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    await run(() => addRequest(group, text));
    setText("");
  }

  // Closing deletes the group, so go back to the list instead of reloading it.
  async function closeForEveryone() {
    setBusy(true);
    try {
      await closeGroup(group);
      onBack();
    } catch (error) {
      toast.error(errorText(error));
      setBusy(false);
    }
  }

  return (
    <article className={css.page} aria-labelledby="group-title">
      <div>
        <Button type="button" variant="ghost" size="sm" onClick={onBack}>
          All groups
        </Button>
      </div>
      <Card className={css.card}>
        <h2 id="group-title" className={css.viewTitle}>{view?.name ?? group.name}</h2>
        <p className={css.meta}>You pray here as {group.memberName}.</p>
        {problem ? <p className={css.problem} role="alert">{problem}</p> : null}
        {view ? (
          <div className={css.status}>
            <div className={css.statusActions}>
              <Button
                type="button"
                disabled={busy || view.youPrayedToday}
                aria-pressed={view.youPrayedToday}
                onClick={() => void run(() => markPrayed(group))}
              >
                {view.youPrayedToday ? <Check className={css.buttonIcon} /> : null}
                {view.youPrayedToday ? "You prayed today" : "I prayed for the group today"}
              </Button>
              <Button type="button" variant="outline" onClick={() => void shareInvite(view).then((done) => done && markCopied())}>
                {copied ? "Copied" : "Invite"}
              </Button>
            </div>
            <p className={css.muted}>
              {view.prayedToday.length ? `Prayed today: ${view.prayedToday.join(", ")}` : "No one has marked prayer yet today."}
            </p>
          </div>
        ) : !problem ? (
          <p className={css.opening} role="status">Opening the group…</p>
        ) : null}
      </Card>

      {view ? (
        <Card className={css.card}>
          <h3 className={css.cardTitle}>Prayer requests</h3>
          <form className={css.requestForm} onSubmit={(event) => void submit(event)}>
            <Label htmlFor="group-request">Ask the group to pray</Label>
            <Textarea id="group-request" value={text} maxLength={MAX_REQUEST} rows={3} placeholder="For my father, who is in the hospital" onChange={(event) => setText(event.target.value)} />
            <div className={css.requestFooter}>
              <span className={css.count}>{text.length}/{MAX_REQUEST}</span>
              <Button type="submit" size="sm" disabled={busy || !text.trim()}>Share request</Button>
            </div>
          </form>
          {view.intentions.length ? (
            <ul className={css.requests}>
              {view.intentions.map((item) => (
                <li key={item.id} className={css.request}>
                  <p className={classes("scripture-text", css.requestText)}>{item.text}</p>
                  <div className={css.requestMeta}>
                    <span className={css.requestBy}>
                      {item.by}, {new Date(item.created).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                    </span>
                    {item.mine ? (
                      // Your own request comes off at once; Undo shares the same words again.
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={busy}
                        aria-label={`Remove the request from ${item.by}`}
                        onClick={() =>
                          void run(() => removeRequest(group, item.id)).then((removed) => {
                            if (removed) toastUndo("Your request was removed.", () => void run(() => addRequest(group, item.text)));
                          })
                        }
                      >
                        <Trash />
                      </Button>
                    ) : group.adminKey ? (
                      // Someone else's words cannot be put back under their name, so ask first.
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button type="button" variant="ghost" size="sm" disabled={busy} aria-label={`Remove the request from ${item.by}`}>
                            <Trash />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remove this request?</AlertDialogTitle>
                            <AlertDialogDescription>{item.by} asked for this prayer. It is deleted for everyone in the group and cannot be brought back.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Keep it</AlertDialogCancel>
                            <AlertDialogAction onClick={() => void run(() => removeRequest(group, item.id))}>Remove</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className={css.empty}>When someone asks for prayer, it shows here.</p>
          )}
        </Card>
      ) : null}

      <div className={css.actions}>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            forgetGroup(group.id);
            onBack();
            toastUndo(`You left ${group.name} on this device.`, () => rememberGroup(group));
          }}
        >
          Leave this group on this device
        </Button>
        {group.adminKey ? (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button type="button" variant="ghost" size="sm" className={css.danger}>Close the group for everyone</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Close {group.name}?</AlertDialogTitle>
                <AlertDialogDescription>Every request in it is deleted, and the invite link stops working for everyone. This cannot be undone.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep the group</AlertDialogCancel>
                <AlertDialogAction onClick={() => void closeForEveryone()}>Close the group</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : null}
      </div>
      <PrivacyNote />
    </article>
  );
}
