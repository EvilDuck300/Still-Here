# Still Here: Alexa Voice Scripts

> **Design / UX copy draft.** Prepared Dec 28, 2026. These are proposed spoken lines, not tested on a device. Open questions for the team are marked **[Open]**; proposals that need agreement are marked **[Proposal]**.
>
> **Tone goals:** calm, short, friendly, not alarming. Plain words for older adults and people who may be confused or just recovering.
>
> **Product promises these scripts follow (README):**
> - Still Here is a safety-awareness tool, **not a medical device**.
> - It **never calls 911 without a person confirming**.
> - Saying "I'm okay" cancels the alert.
> - No response means notify emergency contacts, then offer to call EMS after a time limit the user sets.
> - The bathroom timer uses a contact or motion sensor, never a camera.

---

## 0. Notes before using these

1. **Existing wording conflict.** `docs/ARCHITECTURE.md` describes this Alexa line: *"Are you okay? Say 'I'm okay' if you need help."* That is contradictory, because "I'm okay" would be said when the person does **not** need help. The scripts below replace it.
2. **Proactive announcements are unconfirmed.** ARCHITECTURE lists as open: "Can Alexa proactively announce without wake word when event detected?" and how to pick the right Echo in a home with several. **[Open]** If Alexa cannot start speaking on its own, the check-in may need to arrive as an Alexa notification or announcement that the person opens, or rely on the phone. The scripts work either way, but the opening line may change.
3. **Placeholders:** `[Name]` is the person at home, `[Contact]` is the first emergency contact, `[Room]` is the room name, `[N]` is minutes.
4. **Invocation name:** ARCHITECTURE uses "Still Here" ("Alexa, tell Still Here I'm okay"). Keep that unless the team changes it.
5. **Suggested accepted answers** for "I'm okay": "I'm okay", "I'm fine", "I'm all right", "yes", "cancel". For help: "help", "I need help", "no", "I'm not okay". **[Proposal]** **[Open]** Confirm which phrases Alexa reliably recognizes, especially from someone on the floor or speaking weakly.
6. **Reprompts:** if Alexa hears nothing or does not understand, it should repeat once, calmly, then wait. Exact reprompt timing depends on Alexa session behavior. **[Open]**

---

## 1. "Are you okay?" check-in

**Fall or unusual movement**
> "Hi [Name], this is Still Here. I noticed something that might have been a fall in the [Room]. Are you okay? You can say 'I'm okay', or 'I need help'."

**Unusual movement (possible seizure-like activity)**
> "Hi [Name], this is Still Here. I noticed some unusual movement in the [Room]. Are you okay? You can say 'I'm okay', or 'I need help'."

*Why "unusual movement":* it avoids saying "seizure", which would sound like a diagnosis.

**Inactivity**
> "Hi [Name], this is Still Here. It's been quiet for a while, so I just wanted to check in. Are you okay? You can say 'I'm okay', or 'I need help'."

**Shorter version (if the first prompt gets no answer)**
> "[Name], are you okay? Say 'I'm okay' if you're all right, or 'I need help'."

**Gentle reprompt (didn't understand)**
> "Sorry, I didn't catch that. Are you okay? Say 'I'm okay', or 'I need help'."

---

## 2. "I'm okay" response

**Standard**
> "Thanks, [Name]. Glad you're okay. I've let your check-in close, and I won't alert anyone."

**If caregivers get a note that the person confirmed okay (team decision)**
> "Thanks, [Name]. Glad you're okay. I'll let [Contact] know you checked in."

**Manual check-in ("Alexa, tell Still Here I'm okay" when no check-in is active)**
> "Thanks, [Name]. I've noted that you're okay."

**[Open]** Should an "I'm okay" after an event send caregivers a low-priority "checked in okay" note, or nothing? The phone's current success message says "We've let your caregivers know you're okay!"

---

## 3. "I need help" response

> "Okay, [Name]. I'm letting [Contact] know now. If you can, stay where you are and try to stay calm. Help is being contacted."

**If the person asks for 911**
> "I can't call 911 myself, but I'm letting [Contact] know right away. If you can reach a phone, you can call 911."

*Why:* keeps "never calls 911 without a person confirming". **[Open]** Should the phone app then show a one-tap "Call 911" button for the person or a caregiver?

---

## 4. No response

**Before contacting anyone (last gentle reminder)**
> "[Name], I'm still here. If you're okay, just say 'I'm okay'."

**After the time limit, when contacts are being notified**
> "I haven't heard back, so I'm letting [Contact] know to check on you."

*Note:* if nobody can answer, Alexa is speaking to an empty room or someone who cannot respond. Keep it short and calm, and do not repeat it many times. **[Proposal]**

**What the caregiver hears or reads (caregiver alert, spoken if delivered by Alexa to a caregiver's device, otherwise the notification text)**
> "Still Here alert: [Name] didn't respond to a check-in after possible unusual movement in the [Room] at [time]. Please check on [Name]."

**[Open]** Can Still Here speak on a caregiver's Echo at all, or do caregiver alerts only go by phone notification, SMS, or email? ARCHITECTURE lists SNS push, SMS, and email for contacts.

---

## 5. Caregiver alert (message text for phone, SMS, or email)

Keep medical details out of notifications. **[Proposal]**

- **No response:** "Still Here: [Name] didn't respond to a check-in after a possible fall in the [Room] at [time]. Please check on them."
- **Asked for help:** "Still Here: [Name] asked for help at [time]. Please contact them now."
- **Confirmed okay:** "Still Here: [Name] confirmed they're okay after a check-in at [time]."
- **Bathroom timer, no response:** "Still Here: [Name] hasn't come out of the bathroom and didn't respond to a check-in. Please check on them."
- **Device offline:** "Still Here: [Name]'s [device name] is offline, so check-ins may be missed until it reconnects."

**Follow-up offer to call EMS (to a caregiver, after the user-set time limit)**
> "Still Here: [Name] still hasn't responded. If you think this is an emergency, you can call 911. Still Here will not call 911 for you."

*Why:* README escalation says "offer to call EMS after a time limit the user sets". A person decides and places the call.

---

## 6. Bathroom safety timer

Sensor only, never a camera. Keep it discreet and respectful.

**Timer runs out, check-in starts**
> "Hi [Name], this is Still Here. Just checking in. Are you okay in there? Say 'I'm okay', or 'I need help'."

**Person says "I'm okay"**
> "Thanks, [Name]. Take your time. I'll check again later if you're still in there."

**[Open]** After "I'm okay" in the bathroom, should the timer restart, and for how long?

**Person says "I need help"**
> "Okay, [Name]. I'm letting [Contact] know now."

**No response**
> "I haven't heard back, so I'm letting [Contact] know to check on you."

---

## 7. Device or connection problems (optional)

**To the person at home, if a device goes offline (only if the team wants spoken notices)**
> "Hi [Name], your [device name] seems to be offline, so I might miss some check-ins until it's back."

---

## 8. Words to avoid

- "Emergency", "danger", "urgent", or alarm sounds in the check-in itself.
- "Seizure detected" or "fall detected" as a certainty. Use "might have been a fall" or "unusual movement".
- "Calling 911" or "emergency services have been contacted", unless a person actually did that.
- Technical words like "event", "escalation", "webhook", or device IDs.

## 9. Questions for the team

1. Can Alexa start the check-in by itself, or does the person need to open a notification? (Open in ARCHITECTURE.)
2. Which phrases should count as "I'm okay" and "I need help"?
3. Does "I'm okay" notify caregivers, or only close the check-in?
4. How many times should Alexa repeat the check-in before contacts are notified?
5. After "I'm okay" in the bathroom, does the timer restart?
