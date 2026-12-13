# SpotX

Underground community radio (AzuraCast / AzuraHosting) + chat, quiz, games και WTF facts.
Next.js 16 · React 19 · Sanity (Studio στο `/studio`) · Pusher (chat).

## Ξεκίνημα

```bash
npm install
cp .env.example .env.local   # συμπλήρωσε τα κλειδιά
npm run dev
```

## Δομή

- `src/app/(site)/` — όλες οι σελίδες του site (αρχική, quiz, games)
- `src/app/studio/` — Sanity Studio (χωρίς header/footer/player)
- `src/components/radio/` — ο player: ζει στο layout, οπότε **η μουσική δεν σταματά όταν αλλάζεις σελίδα**
  - `radioConfig.ts` — URL του stream και του now-playing API
- `src/components/hero/` — hero με το κασετόφωνο
  - `heroConfig.ts` — θέσεις ηχείων/κασέτας σε pixels της εικόνας. **Αν αλλάξεις εικόνα hero, άλλαξε εδώ τα νούμερα.**
- `src/components/chat/` — chat σε στυλ Messenger (Pusher + presence channel για το "ποιος είναι online")
- `src/components/games/gamesList.ts` — λίστα παιχνιδιών (πρόσθεσε εδώ κάθε νέο παιχνίδι)

## Εικόνες (public/)

- `desktophero.webp` — 1200×720 (ή ίδια αναλογία 5:3)
- `mobilehero.webp` — 1080×1920 (9:16)
- `xlogo.webp` — λογότυπο με διάφανο φόντο

## Sanity

Τύποι: `funFact` (WTF), `quiz`, `wordleWord`, `memoryGame`. Τα πεδία είναι ίδια με πριν, οπότε όλο το υπάρχον περιεχόμενο εμφανίζεται κανονικά.
Το schema του `blog` αφαιρέθηκε· τα παλιά άρθρα μένουν στο dataset αλλά δεν εμφανίζονται πουθενά.
