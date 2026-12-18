import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Check, ChevronRight } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  GROUPS_CHANGED_EVENT,
  GroupServiceError,
  createGroup,
  fetchGroup,
  getSavedGroups,
  inviteLink,
  markPrayed,
  type GroupView,
  type SavedGroup,
} from "@/lib/prayerGroups";
import { useCopied } from "@/hooks/useCopied";
import { toast } from "sonner";
import css from "./PrayerPartner.module.css";

// A prayer partner is a prayer group of two, named so both phones recognise it. It uses the same private link,
// first names only, and the same three-day "prayed today" marks as any group.
export const PARTNER_PREFIX = "Prayer partners · ";

function isPartner(group: SavedGroup) {
  return group.name.startsWith(PARTNER_PREFIX);
}

// Opens the share sheet, or copies the invite where there is none. True when it was copied.
async function sendInvite(group: SavedGroup) {
  const url = inviteLink(group.id);
  const text = `Be my prayer partner? We'll each tap “I prayed for you” when we pray. First names only, no account.`;
  try {
    if (navigator.share) {
      await navigator.share({ title: "Pray with me", text, url });
      return false;
    }
    await navigator.clipboard.writeText(`${text} ${url}`);
    return true;
  } catch (error) {
    if ((error as Error)?.name !== "AbortError") toast.error("Couldn't open sharing on this device.");
    return false;
  }
}

function PartnerRow({ group }: { group: SavedGroup }) {
  const [view, setView] = useState<GroupView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, markCopied] = useCopied();

  const load = useCallback(async () => {
    try {
      setView(await fetchGroup(group.id, group.memberId));
      setError(null);
    } catch (problem) {
      setError(problem instanceof GroupServiceError ? problem.message : "Couldn't reach the prayer partner list. It needs a signal.");
    }
  }, [group.id, group.memberId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function prayed() {
    setBusy(true);
    try {
      await markPrayed(group);
      await load();
    } catch (problem) {
      toast.error(problem instanceof GroupServiceError ? problem.message : "Couldn't send “I prayed for you”. It needs a signal.");
    } finally {
      setBusy(false);
    }
  }

  const friends = view?.prayedToday.filter((name) => name !== group.memberName) ?? [];
  return (
    <div className={css.partner}>
      <p className={css.partnerName}>{group.name.slice(PARTNER_PREFIX.length)}</p>
      {error ? <p className={css.muted}>{error}</p> : null}
      {view ? (
        <p role="status" className={css.muted}>
          {friends.length ? `${friends.join(" and ")} prayed for you today.` : "Your partner hasn't marked prayer yet today."}
        </p>
      ) : null}
      <div className={css.actions}>
        {view?.youPrayedToday ? (
          <span className={css.done}>
            <Check className={css.icon} /> You prayed for them today
          </span>
        ) : (
          <Button type="button" disabled={busy || !view} onClick={() => void prayed()}>
            I prayed for you
          </Button>
        )}
        <Button type="button" variant="ghost" onClick={() => void sendInvite(group).then((done) => done && markCopied())}>
          {copied ? "Copied" : "Send invite again"}
        </Button>
      </div>
    </div>
  );
}

// Me > Prayer partner: pray for one friend each day and see when they've prayed for you.
export function PrayerPartner() {
  const [partners, setPartners] = useState<SavedGroup[]>(() => getSavedGroups().filter(isPartner));
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const nameInput = useRef<HTMLInputElement>(null);
  // The row that opened the form is gone once it shows, so focus moves to the name field rather than being lost.
  useEffect(() => {
    if (open) nameInput.current?.focus();
  }, [open]);

  useEffect(() => {
    const refresh = () => setPartners(getSavedGroups().filter(isPartner));
    window.addEventListener(GROUPS_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(GROUPS_CHANGED_EVENT, refresh);
  }, []);

  async function start(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const group = await createGroup(`${PARTNER_PREFIX}${name.trim()} & a friend`, name);
      // The form closes once the partner row appears, so a copied invite is said in a toast.
      if (await sendInvite(group)) toast.success("Invite copied. Send it to your friend.");
    } catch (problem) {
      toast.error(problem instanceof GroupServiceError ? problem.message : "Couldn't create the invite. It needs a signal.");
    } finally {
      setBusy(false);
    }
  }

  // With no partner yet, one quiet row; the form opens only when the person chooses it.
  if (!partners.length && !open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={css.openRow}
      >
        <span className={css.openText}>
          <span className={css.openTitle}>Pray with a friend</span>
          <span className={css.openHint}>Each of you prays for the other every day</span>
        </span>
        <ChevronRight aria-hidden className={css.chevron} />
      </button>
    );
  }

  return (
    <section aria-labelledby="partner-title" className={css.section}>
      <h3 id="partner-title" className={css.title}>Pray with a friend</h3>
      <p className={css.intro}>
        Pray for one friend every day. Each of you taps “I prayed for you”, and the other sees it. First names only, no account.
      </p>
      {partners.length ? (
        <div className={css.partners}>
          {partners.map((group) => (
            <PartnerRow key={group.id} group={group} />
          ))}
        </div>
      ) : (
        <form className={css.form} onSubmit={(event) => void start(event)}>
          <div className={css.field}>
            <Label htmlFor="partner-name">First name</Label>
            <Input ref={nameInput} id="partner-name" value={name} maxLength={30} required autoComplete="given-name" onChange={(event) => setName(event.target.value)} />
          </div>
          <Button type="submit" variant="outline" className={css.invite} disabled={busy || !name.trim()}>
            Invite a friend
          </Button>
        </form>
      )}
    </section>
  );
}
