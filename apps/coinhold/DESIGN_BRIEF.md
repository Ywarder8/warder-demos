# Coinhold design brief (prompt for Claude Design)

Paste everything below the line into Claude Design. Attach screenshots of the current app
(each tab, light and dark, phone width) so it can see what exists today.

---

Redesign the UI and game art for **Coinhold**, a mobile-first personal finance game I plan to sell.
I've attached screenshots of the working prototype. Keep every feature and piece of information it
shows, but give it a polished, distinctive, premium look that feels like a real kingdom-builder game
while staying fast to read.

**What Coinhold is**
Your real money becomes a medieval kingdom. Debts are dragons with HP bars (colour shows the
interest rate; high-interest ones breathe fire). Your emergency fund builds the castle walls (tier 1
at 1 month of essential costs saved, tier 2 at 3 months, tier 3 at 6 months with a moat). Each income
stream is a building that levels up from 1 to 4 stars: Guild Hall (job), Market (business, with
profit and margin), Workshop (side gigs), Gold Mine (investments and rent), Trading Post (other
income). Investments grow an orchard. Good habits earn XP, ranks (Peasant, Farmhand, Merchant, Squire,
Knight, Baron, Earl, Duke, Prince, Monarch), weekly check-in streaks with shields, quests and trophies.

**Who it's for**
Adults 20-45 who find budgeting apps boring and like casual strategy games (Clash of Clans, Kingdom
Rush, Stardew Valley). Many are paying down credit cards or loans, and some run a small business or
side gig. It must be simple enough that a first-time user understands each screen within five
seconds: big numbers, plain words, one main action per card.

**Screens to design (phone at 390px first, then desktop at 1280px)**
1. **Kingdom (home):** a one-line headline ("This month you are $725 ahead. Your biggest threat is the
   Store card dragon at 27.9%."), then the living castle scene, then 4 stat tiles (kingdom value with
   sparkline, left this month, % saved vs 20% goal, debt left), then dragon cards (HP bar, APR,
   monthly interest "fire", Pay minimum and Extra attack buttons) and treasury cards (emergency fund,
   investments, Deposit button).
2. **Realm:** a resource bar (Gold in, Upkeep, Tribute, Treasury, Surplus per month); a "trade routes"
   flow chart from income streams to bills, living costs, business costs, debt payments, savings and
   money left over; Holdings cards (one illustrated building per income stream with level stars);
   a bills list with due dates and Paid / Due soon / Not paid status; credit cards with a
   %-of-limit bar and a 30% marker; loans with payoff time.
3. **Money map:** spending donut with category list, budget bars with today's pace marker, monthly
   income vs spending bars with the net under each month, net worth line.
4. **Quests:** quest cards (medallion icon, XP reward, progress bar, glowing Claim button when
   done), subscription audit table (Keep / Cancel), trophy hall.
5. **Advisor:** ranked "battle plan" moves with yearly dollar impact, a debt payoff simulator
   (slider; three result cards: minimums only, highest rate first, smallest balance first), an
   investment growth forecast.
6. **Ledger:** add a transaction, bank CSV import, budgets, accounts and debts table (type, balance,
   APR, minimum, card limit), install-app panel, PIN lock, backup.
7. **Moments:** level-up celebration, dragon slain, weekly check-in summary, PIN lock screen,
   first-run "Found your kingdom" empty state, and a toast for "+40 XP".

**Game art I need (as a consistent illustration set, vector, flat-shaded with soft gradients)**
- Castle in 4 states: wooden palisade, stone walls, walls with gatehouse towers, walls with a moat.
  The keep gains towers as the player levels up. Day and night versions.
- 3 dragon types by interest rate (cool violet under 7%, orange 7-15%, red with fire 15%+), each
  with idle and hit poses and a defeated state.
- 5 income buildings x 4 levels each (Guild Hall, Market, Workshop, Gold Mine, Trading Post).
- Orchard trees with gold fruit, village houses, clouds, birds, sun/moon, hills.
- Icons: coin, sword, shield, castle wall, seed, scroll, trophy, flame, crown, plus the app icon
  (gold shield with castle silhouette on royal purple, flag attached to the tower).

**Design system to deliver**
Colour tokens for light and dark mode, a type scale (display face with medieval character used
sparingly for headings and ranks, plus a highly legible sans for numbers and body), spacing, radius,
elevation, and components: header/HUD with level badge and XP bar, tab bar (bottom tab bar on phones,
6 tabs), stat tile, card, progress bar, status chip (good / warning / over, always icon + word, never
colour alone), primary and gold buttons with a pressed state, inputs, table, toast, modal, chart styles.

**Rules**
- Readable at a glance: the most important number on each card is the biggest thing on it.
- Accessibility: WCAG 2.1 AA contrast in both themes, tap targets at least 44px, nothing conveyed
  by colour alone, works with reduced motion.
- Charts: one categorical palette in a fixed order, colour-blind safe, thin marks, labels in text
  colours (not series colours), no dual axes.
- Money stays serious: playful art around the edges, but numbers, dates and buttons are crisp and
  trustworthy. Never cartoonish on amounts.
- Avoid generic AI looks: no purple-to-blue gradient hero on white, no emoji as icons, no cream
  background with terracotta accent, no rounded cards with a coloured stripe down the side.
- Everything must be buildable as HTML/CSS/SVG in a single-page web app that installs on phones
  (PWA). Prefer SVG illustrations I can swap in per state.

**Deliverables**
1. The design system (tokens + components) as its own page.
2. Every screen above at phone and desktop width, light and dark, using realistic sample data:
   income $4,200 paycheck + ~$800 Etsy business + side gigs; credit card $3,400 of $8,000 at 24.9%;
   store card $640 of $1,500 at 27.9%; car loan $9,800 at 6.5%; student loan $14,200 at 5%;
   emergency fund $2,600; brokerage $5,400; player is a level 4 Squire on a 3-week streak.
3. The illustration set direction: castle states, the three dragons and the five buildings at
   level 1 and level 4.
