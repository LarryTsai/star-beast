# StarBeast

## Product Proposal — Version 1.2 (English Edition)

**Document status:** Product planning baseline

**Product type:** Parent-child creature-raising game

**Target age:** 3–6 years

**Primary users:** One child and their parent(s)

**Target platform:** Mobile and tablet PWA

**Language:** English edition

**Storage strategy:** Local-first, offline-capable

**Document purpose:** Shared baseline for PRD, UI/UX design, technical design, and development planning

# 1. Product Overview

## 1.1 Vision

StarBeast is a parent-child creature-raising game built around earning stars, caring for a lively creature companion, choosing evolution paths, and discovering playful interactions.

When a child completes an agreed everyday activity, the child or parent can add stars. Stars become energy that helps the creature grow and evolve.

The creature is more than a static reward image. It has idle behaviors, funny animations, expressive reactions, voice lines, and social events. It can move and play even when the child is not touching the screen. When touched, it responds with simple, delightful actions.

When an evolution milestone is reached, the child chooses which evolution path to take. Previously unlocked forms remain permanently recorded in the creature collection.

## 1.2 Core Value

1. **Positive reinforcement:** Connect specific everyday efforts with clear, positive feedback.
2. **Companionship:** Give the creature a recognizable personality and a sense of life.
3. **Achievement:** Make progress visible through stars, evolution, and collection milestones.
4. **Choice:** Let the child choose an evolution path and feel involved in the creature's journey.
5. **Family participation:** Let children participate while parents retain control of rules and data.

## 1.3 Product Principles

- Encourage rather than shame, threaten, or remove earned achievements.
- Never deduct stars because a child cries, expresses emotions, is tired, is unwell, or makes a reasonable request.
- Never penalize a child for not opening the app. Creatures do not die, become ill, or regress.
- Unlocked creatures and evolution forms remain permanently available.
- No stranger chat, public profiles, ads, or paid random rewards are required for the MVP.
- All primary interactions must be suitable for preschool touch use: large controls, minimal text, and clear feedback.

# 2. Users and Key Scenarios

## 2.1 User Roles

### Child — Primary Player

- Age range: 3–6.
- Needs: simple interactions, friendly visuals, immediate feedback, and easy-to-understand choices.
- Can: add stars on their own (+1 at a time, up to a daily limit), touch the creature, watch evolution, choose an evolution path, and browse the collection.
- Cannot: add +2 or +3 or deduct stars on their own, change rules, delete history, reset data, or modify evolution thresholds.

### Parent — Administrator

- Sets reward and adjustment rules.
- Performs +2, +3, and deductions. Parent actions are not subject to the daily limit.
- Reviews transaction history and reverses mistakes.
- Manages sound, voice, creature, and evolution settings.
- Exports and restores local data.

## 2.2 Key Scenarios

1. A child finishes brushing their teeth. The parent or child taps **“Great Job! +1”**.
2. A star flies toward the creature. The creature jumps and says an encouraging line.
3. The child taps the creature. It reacts with a ticklish, rolling, or playful animation.
4. After a period of inactivity, the creature randomly yawns, chases its tail, or plays with a floating star.
5. When an evolution milestone is reached, the child chooses one of the available paths.
6. Another in-game creature visits and performs a short interaction with the player's creature.
7. The parent reviews the transaction history and reverses an accidental operation if needed.

# 3. Product Scope and Release Plan

## 3.1 MVP Scope

- One child profile.
- Add stars, subtract stars, confirm actions, and undo transactions.
- Star transaction history.
- One starter creature.
- At least two first-stage evolution branches.
- Permanent evolution unlocks.
- Creature idle, touch, and funny animations.
- Pre-recorded voice lines and sound effects.
- Basic in-game visitor events; no connection to strangers or other players.
- Creature encyclopedia.
- Parent mode and settings.
- Persistent local storage and offline support.
- Export and import of local data backups.

## 3.2 Deferred Features

- Multiple child profiles.
- Cloud synchronization across devices.
- Visits between real family members' devices.
- Open-ended AI conversations.
- Large explorable creature world.
- Seasonal events, story missions, and a larger creature roster.
- Online accounts and community features.

## 3.3 Out of Scope

- Cash, shopping, or real-world purchases.
- Stranger chat or public social features.
- Login streak penalties.
- Creature death, disappearance, regression, or punishment for inactivity.
- Deducting stars for crying, emotional expression, or normal childhood needs.

# 4. Star Point System

## 4.1 Basic Rules

Stars represent creature growth energy. They are not money and are not redeemable for physical products.

| Action | Suggested points | Performed by | Example |
|---|---|---|---|
| Regular reward | +1 | Child or parent | Completes an agreed activity |
| Special reward | +2 | Parent | Completes an activity independently or shows sustained effort |
| Big achievement | +3 | Parent | Makes an especially meaningful effort |
| Regular adjustment | -1 | Parent | Parent adjusts points after explaining an unmet agreement |
| Special adjustment | -2 | Parent | Parent applies a clearly explained, pre-agreed rule |

Adding +2 or +3 and all deductions require parent verification. A child's own +1 taps have a daily limit, set to 10 stars by default and adjustable by parents. Transactions that have been undone do not count toward the limit. When the limit is reached, the creature gently asks the child to find a parent; no error message is shown.

All deductions must be decided or confirmed by a parent. The app must never independently judge whether a child has been “good” or “bad”.

## 4.2 Point Constraints

- The star balance cannot fall below zero. A deduction larger than the balance stops at zero, and the amount actually deducted is recorded. The subtract button is disabled when the balance is zero.
- Points are integers.
- Every operation receives a unique transaction ID.
- Each transaction records type, amount, timestamp, optional reason, and actor role. Whether it has been undone is determined by the presence of a reversal transaction.
- Historical transactions are not overwritten. Undo always creates a reversal transaction that points to the original.
- Evolution unlock records are stored separately from the current star balance.

## 4.3 Add-Star Flow

1. The child taps +1, or a parent completes verification and selects +1, +2, or +3.
2. The app creates a transaction and updates the balance.
3. Stars animate toward the creature.
4. The creature plays a happy animation.
5. A suitable voice line is selected from the relevant dialogue pool.
6. Evolution progress is updated.
7. If the next stage's threshold is reached for the first time, the app records the milestone and enters the pending-evolution state.

Suggested lines:

- “Yay! I'm getting stronger!”
- “You did an amazing job!”
- “Thanks for giving me a star!”
- “Let's do it together!”
- “I'm almost ready to evolve!”

## 4.4 Subtract-Star Flow

1. The user taps the subtract button.
2. A simple confirmation screen explains how many stars will be removed.
3. A parent completes verification and confirms the action.
4. The app creates a deduction transaction.
5. The creature briefly shows a thoughtful or mildly disappointed expression.
6. The creature ends with an encouraging line rather than blaming the child.
7. A parent-only undo option remains available.

Suggested lines:

- “That's okay. We can try again!”
- “We'll do even better next time!”
- “Let's keep trying together!”

## 4.5 Undo

- Parents can undo the most recent valid transaction.
- Undo creates an audit record; it does not erase the original transaction.
- Undo is calculated from the amount actually added or deducted by the original transaction, and the star balance is updated at the same time.
- If the original transaction triggered an evolution, undoing the points does not cancel the reached milestone or lock unlocked forms again.
- Buttons are temporarily disabled while a transaction is being processed to prevent duplicate taps.

# 5. Creature Growth and Evolution

## 5.1 Suggested Evolution Thresholds

| Star milestone | Stage | Description |
|---|---|---|
| 0 | Baby | Starter creature |
| 20 | First evolution | Choose an evolution branch |
| 50 | Second evolution | Continue along the selected path |
| 100 | Final form | Unlock the main evolved form |
| 200 | Special form | Potential future expansion |

Thresholds are checked against the current star balance, and the progress bar uses the same number. Reaching a threshold for the first time is recorded permanently; later deductions or undo operations do not cancel it.

The MVP includes the first evolution only. Once it is complete, the progress bar changes to show the current star balance and a “More evolutions coming soon” message, and stars can still be added. The 50-, 100-, and 200-star stages open in later releases and will be checked against the star balance at that time.

Parents can adjust thresholds. Changes do not affect stages already reached. These values should be reviewed after observing real family usage.

## 5.2 Evolution Choices

The first evolution offers two clear choices, for example:

- **Lightning Path:** energetic, fast, and brave.
- **Starlight Path:** gentle, clever, and magical.

Each option should show a full character illustration, name, and short description. The child can preview both forms before confirming a choice. The chosen path is recorded after confirmation.

## 5.3 Evolution Rules

- Evolution is triggered when the current star balance reaches a threshold for the first time. Each stage triggers only once.
- Evolution is not completed automatically; the child makes the choice. If the app is closed partway through, the pending state is kept and the child can continue next time.
- Unlocked stages remain permanently available.
- Losing stars never causes regression.
- A child cannot casually change a chosen branch. A parent may reset the route in Parent Mode with a second confirmation. The child then chooses again, and forms already unlocked stay in the encyclopedia.
- Each evolution unlocks new visuals, animations, voice lines, or interactions.

## 5.4 Evolution Ceremony

1. The progress bar reaches its milestone.
2. The scene transitions into a special evolution setting.
3. If the stage has branches, the options appear for the child to preview and confirm.
4. The creature moves to the center of the screen.
5. Star energy begins to orbit around it.
6. The creature glows and transforms.
7. The chosen new form is revealed.
8. Evolution sound effects and a unique voice line play.
9. The completed evolution is shown.

As soon as the child confirms a branch, the app saves the choice and updates the encyclopedia and unlock records before playing the remaining animation. This prevents data loss if the app is closed partway through.

# 6. Living Creature System

This is the product's key differentiator. The creature should behave independently rather than moving only when a button is pressed.

## 6.1 Idle Animations

Planned animation set, of which the MVP includes at least five:

- Natural breathing and blinking.
- Looking left and right.
- Stretching.
- Yawning.
- Sitting down to rest.
- Small hops.
- Watching a floating star.
- Briefly falling asleep.

Idle animations should be selected randomly with timing and probability controls to avoid repetitive behavior.

## 6.2 Funny Animations

At least five animations should be included in the MVP:

1. Chasing its own tail.
2. Sneezing and startling itself.
3. Losing balance after a jump and landing on its bottom.
4. Dancing in place.
5. Chasing a floating star.

Future ideas:

- Pretending to be powerful, then sitting down by mistake.
- Puffing up its cheeks.
- Tripping over its own tail.
- Hiding at the edge of the screen and peeking out.
- Burping and looking confused.

Animations can repeat, but the same action should not occur too frequently.

## 6.3 Touch Interactions

| Touch input | Suggested reaction |
|---|---|
| Tap the head | Blink, smile, or act affectionate |
| Tap the body | Wiggle or roll |
| Tap the feet | Small jump |
| Tap the tail | Look surprised or chase the tail |
| Long press | Trigger a special interaction or expression |

Suggested voice lines:

- “Hehe! That tickles!”
- “Were you looking for me?”
- “Haha, I'm ticklish!”
- “Hug, please!”
- “One more time!”

Touch zones should be slightly larger than the visible body parts to support preschoolers' developing motor skills.

## 6.4 Creature Personality

Each creature type should have distinct movement, expressions, and dialogue. The starter creature has no attribute; it gains one when the child chooses a path at the first evolution.

| Attribute | Personality | Signature behavior |
|---|---|---|
| Lightning | Energetic and mischievous | Quick runs, sparks, jumps |
| Starlight | Gentle and affectionate | Floating, glowing, waving |
| Forest | Sleepy and curious | Playing with leaves, napping, looking around |
| Water | Playful and friendly | Blowing bubbles, swimming, wobbling |

# 7. Creature Social Events — “Visiting Friends”

## 7.1 Concept

A visitor event lets another in-game creature briefly enter the home screen and interact with the player's creature. This creates the feeling that the creature has friends who come over to play.

The MVP uses virtual in-game visitors only. It does not connect to strangers, online communities, or chat services.

## 7.2 Event Examples

| Event | Animation | Dialogue |
|---|---|---|
| A friend visits | Waves and walks closer | “Hi! I came to play!” |
| Dance together | Both creatures dance | “Let's dance together!” |
| Play catch | Creatures pass a ball | “Catch! Catch!” |
| Funny moment | One creature falls; the other checks on it | “Oops! Are you okay?” |
| Share a star | A star floats between them | “This star is for you!” |
| Rest together | Both sit or fall asleep | “Let's take a little break.” |

## 7.3 Event Flow

1. The event engine checks whether the event can run.
2. A visitor is selected from the available creature list.
3. An interaction template is selected.
4. The visitor entrance animation plays.
5. Animations and voice lines play.
6. The visitor leaves when the event ends.
7. The main creature returns to its previous state.

Recommended event duration: 5–15 seconds.

## 7.4 Trigger and Frequency

- Do not force a visit every time the app opens.
- Visits may be triggered with a low probability after a period of home-screen inactivity.
- Each event has a cooldown.
- Important events such as rewards and evolution take priority over ordinary visits.
- If the child is actively interacting, postpone or skip the visit.
- Parents can disable automatic events.

## 7.5 Technical Approach

The first version uses local event templates and random selection. No AI or network connection is required.

See `SocialEvent` in section 12.4 for the event template data structure.

# 8. Voice and Dialogue System

## 8.1 Voice Direction

- Language: English edition; the product's original target locale may use Traditional Chinese (Taiwan).
- Style: playful, natural, warm, and energetic.
- Use pre-recorded audio for the MVP rather than depending on cloud text-to-speech.
- Different creatures may have different voices, while keeping playback volume consistent.

## 8.2 Dialogue Categories

| Category | Example |
|---|---|
| Greeting | “Good morning! You're here!” |
| Happy | “Yay! I'm so happy!” |
| Affectionate | “Come play with me!” |
| Funny | “Oops! That was a funny one!” |
| Surprised | “Whoa! What's that?” |
| Encouraging | “You did a great job!” |
| Sleepy | “Good night. Time for a nap!” |
| Evolution | “Wow! I've become stronger!” |
| Visiting | “Hi! I came to see you!” |

## 8.3 Voice Triggers

- The user's first touch after the app opens, because browsers usually block autoplay.
- Creature tap.
- Star addition or deduction.
- Idle behavior.
- Visitor event.
- Evolution completion.

## 8.4 Audio Throttling

- General idle dialogue should have a 30–60 second cooldown.
- Important event dialogue may play immediately.
- Avoid repeating the same line within a short period.
- Queue or cancel nonessential dialogue if an animation is already playing.
- Provide separate volume and on/off controls for sound effects and voice.
- Respect device mute settings and browser audio playback restrictions.

# 9. Creature Encyclopedia

Each creature entry contains:

- Creature ID and name.
- Attribute.
- Evolution stage.
- Visual assets.
- Unlock requirements.
- Unlock date.
- Signature animation list.
- Voice line list.
- Evolution path.

Features:

- Unlocked creatures show full details.
- Locked creatures appear as silhouettes with a simple hint.
- Previous evolution forms remain viewable.
- Children can replay creature showcase animations.
- The encyclopedia records the player's evolution journey.

# 10. Parent Mode

## 10.1 Protected Entry

- Keep the parent entry away from the most prominent child controls.
- Use a long-press entry followed by a simple parent check.
- The verification method should be practical for family use.
- Children must not be able to directly change rules or delete data.

## 10.2 Features

| Feature | Description |
|---|---|
| Star adjustment | Add or subtract a chosen amount; set the child's daily add-star limit |
| Transaction history | Review all star operations |
| Undo | Reverse the latest operation |
| Evolution settings | Adjust milestone thresholds |
| Audio settings | Control on/off and volume separately for voice and sound effects |
| Interaction settings | Turn automatic visits on or off; reduce motion |
| Creature settings | Review unlocked creatures and paths; reset a branch after a second confirmation |
| Data management | Export and import backups |
| Reset game | Reset only after a second confirmation |

## 10.3 Parent Mode Principles

- Parents control adjustments; the app does not automatically judge behavior.
- Deductions should refer to rules explained in advance.
- Removing an already unlocked creature must never be used as punishment.
- Keep an optional reason for each parent adjustment.

# 11. UI/UX Requirements

## 11.1 Home Screen Layout

Recommended top-to-bottom structure:

1. StarBeast logo and simple settings entry.
2. Current star balance.
3. Main creature stage.
4. Creature status or dialogue bubble.
5. Evolution progress bar.
6. Add-star button (children can tap +1 directly; +2 and +3 require parent verification).
7. Subtract-star button (requires parent verification).
8. Encyclopedia entry.
9. Parent Mode entry.

## 11.2 Design Principles

- The creature is the visual focus; controls should not dominate the screen.
- Use large touch targets and clear icons.
- Important actions need text, visual, and audio cues together.
- Minimize long text; use short phrases and voice.
- Use bright but comfortable colors.
- Animations must not block essential interactions.
- Support portrait phones and tablets.
- Offer a reduced-motion setting.

## 11.3 Screen Inventory

| Screen | Main content |
|---|---|
| Home | Creature, stars, progress, add/subtract controls |
| Star reward | Flying stars and celebration |
| Deduction confirmation | Amount, confirm, and cancel |
| Evolution ceremony | Transformation and branch choice |
| Encyclopedia | Creature collection and evolution history |
| Creature showcase | Animations, voice, and attributes |
| Parent Mode | Points, history, and settings |
| Data management | Backup, restore, and reset |

# 12. Technical Architecture

## 12.1 Recommended Stack

| Layer | Suggested technology | Purpose |
|---|---|---|
| Frontend | React + TypeScript + Vite | UI and application |
| Installability | PWA | Add to mobile home screen |
| Animation | Rive / Lottie / CSS | Creature movement and effects |
| Audio | HTML Audio / Web Audio API | Voice and sound effects |
| Storage | IndexedDB | Game data |
| State management | React Context or Zustand | Application state |
| Testing | Vitest / Playwright | Unit and end-to-end tests |

Choose stable, compatible package versions when creating the project.

## 12.2 Suggested Project Structure

```text
src/
├── app/
│   ├── App.tsx
│   └── router.tsx
├── components/
│   ├── CreatureStage/
│   ├── StarCounter/
│   ├── EvolutionProgress/
│   └── ParentGate/
├── features/
│   ├── star-system/
│   ├── creature-system/
│   ├── evolution-system/
│   ├── social-system/
│   ├── dialogue-system/
│   ├── encyclopedia/
│   └── parent-settings/
├── engine/
│   ├── animation-engine/
│   ├── behavior-engine/
│   ├── dialogue-engine/
│   └── event-engine/
├── assets/
│   ├── creatures/
│   ├── animations/
│   ├── audio/
│   ├── backgrounds/
│   └── effects/
├── storage/
│   ├── database.ts
│   ├── repositories/
│   └── migrations/
└── shared/
    ├── types/
    └── constants/
```

## 12.3 Behavior Engine

Use a finite state machine to manage creature behavior.

| State | Description |
|---|---|
| IDLE | Normal idle |
| HAPPY | Happy reaction |
| SAD | Mild disappointment |
| PLAYING | Playing |
| DANCING | Dancing |
| SLEEPING | Sleeping |
| VISITING | Visitor event |
| EVOLVING | Evolution |

Requirements:

- Only one primary animation state can run at a time.
- Voice is managed separately by the Dialogue Engine and can play alongside any animation state.
- During VISITING, actions such as dancing and playing catch are controlled by the event template and do not switch the primary state.
- Important events have higher priority.
- User touch can interrupt ordinary idle behavior.
- Evolution cannot be overridden by an ordinary idle event.
- The creature returns to a valid state after an animation ends.
- The event engine supports cooldowns and weighted selection.

## 12.4 Core Data Models

```typescript
type CreatureAttribute =
  | "LIGHTNING"
  | "STAR"
  | "FOREST"
  | "WATER";

interface GameProfile {
  childId: string;
  stars: number;
  currentCreatureId: string;
  evolutionStage: number;
}

interface GameSettings {
  childDailyStarLimit: number;
  evolutionThresholds: Record<number, number>; // evolution stage → star threshold
  soundEnabled: boolean;
  soundVolume: number; // 0–1
  voiceEnabled: boolean;
  voiceVolume: number; // 0–1
  socialEventsEnabled: boolean;
  reducedMotion: boolean;
}

interface UnlockedCreature {
  creatureId: string;
  unlockedAt: string;
}

// Created when a threshold is first reached; pending evolution until chosenAt is set
interface EvolutionRecord {
  stage: number;
  reachedAt: string;
  chosenCreatureId?: string;
  chosenAt?: string;
}

interface StarTransaction {
  id: string;
  requestedAmount: number; // requested change; negative for deductions
  amount: number; // actual change; deductions stop at a zero balance
  type: "ADD" | "SUBTRACT" | "UNDO";
  reason?: string;
  actor: "CHILD" | "PARENT";
  createdAt: string;
  reversesTransactionId?: string;
}

interface Creature {
  id: string;
  name: string;
  attribute?: CreatureAttribute; // the starter creature has no attribute
  stage: number;
  animationSetId: string;
  dialogueSetId: string;
}

interface SocialEvent {
  id: string;
  visitorCreatureId: string;
  animation: string;
  dialogueIds: string[];
  durationMs: number;
  cooldownMs: number;
  weight: number;
}
```

## 12.5 Storage Design

Use IndexedDB with at least these stores:

- profiles
- star_transactions
- creatures
- unlocked_creatures
- evolution_history
- settings

Include database version migrations so that new fields can be introduced without breaking existing saves.

# 13. Non-Functional Requirements

| Area | Requirement |
|---|---|
| Platform | PWA |
| Devices | iOS, Android, tablets |
| Locale | English edition; Traditional Chinese can be added as a locale |
| Offline | Core gameplay works offline |
| Storage | Persistent local data |
| Audio | Voice and sound effects can be controlled separately |
| Input | Touch-first |
| Performance | Visual or audio feedback appears within 100 milliseconds of a tap |
| Security | Parent features are protected |
| Privacy | MVP does not collect children's personal data |
| Maintainability | Data-driven animations, dialogue, and events |
| Accessibility | Reduced motion and clear visual contrast |

# 14. Development Roadmap

The MVP covers Phases 1 to 3, plus the basic visitor events in Phase 4. Items marked “post-MVP” are not part of MVP acceptance.

## Phase 1 — Core Game

- React PWA project.
- Home screen and creature stage.
- Add, subtract, and undo stars.
- Transaction history.
- IndexedDB persistence and offline support.
- Parent Mode and parent verification.
- Data backup export and import.
- Evolution thresholds and state.

**Deliverable:** A usable game foundation with persistent data.

## Phase 2 — Living Creature

- Idle animations.
- Funny actions.
- Touch interactions.
- Creature expressions.
- Pre-recorded voice lines.
- Sound controls.
- Behavior state machine.

**Deliverable:** A creature that acts independently and responds to the child.

## Phase 3 — Growth and Collection

- Evolution animation.
- Two branches for the first evolution.
- New creature assets for both branches.
- Second and later evolution stages (post-MVP).
- Encyclopedia.
- Evolution history.
- Exclusive animations and voice lines.

**Deliverable:** A complete creature-growth loop.

## Phase 4 — Creature World

- Basic visitor events, with at least three templates.
- Two-creature animations.
- Event dialogue.
- Special interactions (post-MVP).
- More creature attributes (post-MVP).
- New scenes and events (post-MVP).

**Deliverable:** A more engaging creature world with companionship and discovery.

# 15. MVP Acceptance Criteria

| Area | Acceptance criteria |
|---|---|
| Add stars | +1, +2, and +3 update correctly; +2 and +3 require parent verification |
| Daily limit | A child's own +1 taps stop adding stars at the limit; parents can still add stars |
| Subtract stars | Deductions work after parent verification and confirmation, and the balance never goes below zero |
| Cancel | An unconfirmed deduction can be cancelled |
| Undo | Parent can reverse the latest transaction, restoring the amount actually changed |
| Transaction history | Every operation is traceable |
| Evolution | A threshold triggers only once, when first reached; the child can continue after closing the app partway through |
| Branch choice | Child can select an evolution path |
| Permanent unlock | Deductions do not remove unlocked forms |
| Idle behavior | At least 5 idle animations |
| Funny actions | At least 5 funny animations |
| Touch interaction | At least 5 reactions |
| Voice | At least 20 pre-recorded lines |
| Visitor events | At least 3 event templates |
| Offline | Core features work without a network |
| Persistence | Data remains after closing and reopening |
| Parent Mode | Children cannot directly change rules |
| Audio | On/off and volume can be controlled separately for voice and sound effects |
| Encyclopedia | Unlocked forms can be viewed; locked forms appear as silhouettes |
| Backup and restore | Data is fully restored after export, reset, and import |
| Tap feedback | Visual or audio feedback appears within 100 milliseconds of a tap |

# 16. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| High animation production cost | Start with one creature and a small, polished animation set |
| Growing voice asset library | Organize audio into categories and expand gradually |
| Animation and voice conflicts | Use one behavior engine to coordinate playback |
| Accidental deductions | Add confirmation and parent verification |
| Local data loss | Provide export and import backup |
| Overstimulation | Limit event frequency and provide mute controls |
| Child disappointment | No regression, death, or inactivity penalties |
| Device compatibility | Test on real iOS Safari and Android Chrome devices |

# 17. Future Expansion

After the MVP, consider adding:

1. Multiple collectible creatures and creature switching.
2. Creature rooms and decorations.
3. Multiple child profiles within one family.
4. Additional evolution branches.
5. Creature fusion and special forms.
6. Seasonal backgrounds and holiday events.
7. Multi-scene visitor stories.
8. More personalities, animations, and voice lines.
9. Family device synchronization.
10. Custom tasks and parent-written encouragement lines.

All future features should preserve the product principles: no stranger social features, no ads, and no paid random rewards.

# 18. Product Definition

StarBeast is not merely a star-point tracker. It is a family-friendly creature companion game that uses positive reinforcement as its starting point, creature companionship as its core experience, and evolution and collection as long-term goals.

Its five pillars are:

- **Stars:** Make a child's effort visible.
- **Growth:** Let the child see their creature develop.
- **Evolution:** Create anticipation and meaningful choices.
- **Humor:** Give every creature a playful personality.
- **Companionship:** Build a sense of connection through talking, playing, and visiting friends.

The most important measure of success is not how many stars a child collects. It is whether the child enjoys their creature and feels encouraged to participate in positive everyday activities.

# Appendix A — MVP Asset Checklist

## Creature Assets

- One starter baby creature.
- Two first-evolution branches.
- At least one visitor creature, with entrance, exit, and interaction animations.
- Each creature should include idle, happy, sad, funny, and sleeping animations.

## Animation Assets

- At least 5 idle animations.
- At least 5 funny animations.
- At least 5 touch reactions.
- One star-add animation.
- One star-deduction animation.
- One evolution animation.
- At least 3 visitor-event animations.

## Audio Assets

- At least 20 general voice lines.
- Star reward sound.
- Deduction feedback sound.
- Evolution sound.
- Visitor-event sounds.
- Button interaction sounds.

# Appendix B — Recommended Implementation Order

1. Create the project and data models.
2. Implement star transactions, undo, and parent verification.
3. Build the home screen and creature stage.
4. Implement the behavior state machine.
5. Integrate the first creature animations.
6. Integrate sound effects and voice lines.
7. Implement evolution and branch selection.
8. Build the encyclopedia.
9. Implement the visitor event engine.
10. Complete the remaining Parent Mode settings, backup, offline support, and device testing.

**End of Document — StarBeast Product Proposal v1.2 (English Edition)**
