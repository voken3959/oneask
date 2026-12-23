export const SAMPLE_PROMPT =
  'Plan a 5-day trip to Lisbon for two people in May. We love food, walking and places locals actually go. Budget: €1,500 excluding flights.';

export const PROMPT_CHIPS: { label: string; prompt: string }[] = [
  { label: 'Lisbon in May', prompt: SAMPLE_PROMPT },
  {
    label: 'Cold email to a café',
    prompt:
      'Write a short cold email to a café owner. I sell a simple booking tool for small restaurants. Make it friendly, specific and under 120 words.',
  },
  {
    label: 'Berlin on €40',
    prompt:
      'Plan a rainy Saturday in Berlin for two people on a €40 budget. We like coffee, independent shops and one good meal.',
  },
];

export const DEMO_LATENCIES: Record<string, number> = {
  grok: 1120,
  perplexity: 1380,
  deepseek: 1650,
  chatgpt: 1860,
  gemini: 2050,
  claude: 2320,
};

export const DEMO_ANSWERS: Record<string, string> = {
  claude: `## Lisbon in May, five days for two

May is the sweet spot: warm enough for long walks, before the summer crowds. This plan keeps you on foot and spends the money on food rather than taxis.

**Sleep first.** Book a small hotel or guesthouse in Príncipe Real or Estrela, not Baixa. You get quieter streets, good bakeries and easy tram access without the crush. Budget about €135–145 a night.

**Day 1: Land, drop bags, eat locally.** Settle in, then walk to Campo de Ourique for a late lunch at a neighbourhood tasca. Pick up breakfast supplies at the market. Dinner at Taberna da Rua das Flores (book ahead) or a petiscos bar in Bairro Alto.

**Day 2: Alfama, slowly.** Start at Miradouro das Portas do Sol, then wander downhill without a map. Lunch wherever the chalkboard menu is in Portuguese. Book a small fado house for the evening; expect about €25 each with a drink.

**Day 3: Belém and the river.** Take the train from Cais do Sodré. See the monastery early, walk the riverside, and eat a warm pastel de nata. Skip the fancy waterfront restaurants and eat two streets back.

**Day 4: Sintra by train.** Leave before 9, see Quinta da Regaleira first, then Pena Palace. Bring a picnic from a Lisbon bakery. Back by late afternoon for an easy dinner in Príncipe Real.

**Day 5: Market morning, long goodbye walk.** Browse Mercado de Campo de Ourique (or Time Out Market before noon on a weekday). Walk the river from Cais do Sodré to Alcântara, then finish with grilled fish at a neighbourhood grill.

**Budget for two:** Stay €700 · Food and wine €420 · Trains, trams and Sintra tickets €140 · Fado and treats €120 · Buffer €120. **Total: about €1,500.**

**Book before you go:** the room, one fado night and Taberna da Rua das Flores. Leave the rest loose enough for a long lunch.`,
  perplexity: `## A 5-day Lisbon plan for two in May

**Best areas to stay:** Príncipe Real, Estrela or Campo de Ourique. They are quieter than Baixa, close to trams and full of local restaurants. In May, expect roughly €120–160 a night for a double room ([Visit Portugal](https://www.visitportugal.com/en)).

**Day 1: Arrival and Campo de Ourique.** Check in, then explore the neighbourhood market and grab dinner at a family-run tasca. Keep it easy after the flight.

**Day 2: Alfama and fado.** Walk from Portas do Sol down through Alfama. Book a small fado house in advance; many charge €20–30 per person with a drink ([Visit Lisboa](https://www.visitlisboa.com/)).

**Day 3: Belém.** Take the Cascais line from Cais do Sodré ([CP](https://www.cp.pt/)). Visit the monastery early, then walk the river. Eat pastéis de nata warm.

**Day 4: Sintra day trip.** Train from Rossio, arrive before 9. See Quinta da Regaleira and Pena Palace; buy timed tickets online ([Parques de Sintra](https://www.parquesdesintra.pt/)).

**Day 5: Market and riverside walk.** Mercado de Campo de Ourique in the morning, then the river path to Alcântara.

**Budget for two:** Stay €700 · Food €400 · Transport and tickets €150 · Fado and extras €110 · Buffer €140 = **€1,500**.

**Good to know:** trams get crowded in May. Walk when you can and buy a rechargeable Viva Viagem card for the rest. Check opening hours before each day out.`,
  chatgpt: `## Lisbon in May: 5 days, 2 people, €1,500

| Day | Plan | Food and fun |
|---|---|---|
| 1 | Arrive and settle in Príncipe Real or Estrela | Late lunch at a tasca; dinner at a petiscos bar · €75 |
| 2 | Walk Alfama from Portas do Sol downhill; fado in the evening | Chalkboard lunch; small plates before the show · €100 |
| 3 | Train to Belém; monastery and river walk | Pastéis de nata; grilled fish two streets back · €80 |
| 4 | Day trip to Sintra by train: Regaleira, then Pena Palace | Picnic from a Lisbon bakery · €90 |
| 5 | Mercado de Campo de Ourique, then riverside walk to Alcântara | Market snacks; final dinner at a grill · €75 |

**Where the money goes**
- Stay: €700 for five nights (€140 a night)
- Food and drink: €420
- Transport and tickets: €140
- Fado and small treats: €120
- Buffer: €120
- **Total: €1,500**

**Book ahead:** the room, one fado night and one dinner spot. Sintra tickets are cheaper and faster with a timed slot.

**Local rhythm:** lunch is the main meal and dinner starts late. Order the daily special, not the tourist menu, and carry some cash for small tascas.`,
  gemini: `## Five days in Lisbon for two, May, about €1,500

**Base yourself in Príncipe Real or Estrela.** You are central, but mornings feel like a neighbourhood: bakeries, small grocery stores and tree-lined streets. Five nights at about €140 = €700.

**Day 1: Arrive and find your feet.** Unpack, walk to a nearby miradouro for sunset, then eat at a local tasca. Save the big sights for tomorrow.

**Day 2: Alfama and Mouraria on foot.** Start at Portas do Sol, weave down through Alfama and stop for lunch wherever the specials board looks good. In the evening, book a small fado house. Around €25 each with a drink.

**Day 3: Belém half-day.** Go early by train from Cais do Sodré. Visit the monastery first, then the riverside and the pastéis de nata. Return to the city for a relaxed dinner.

**Day 4: Sintra.** Take the early train from Rossio. Quinta da Regaleira first, Pena Palace second, picnic lunch from a Lisbon bakery. Keep the evening free.

**Day 5: Market and river.** Browse Mercado de Campo de Ourique on Saturday morning if your dates line up, otherwise Time Out Market before noon. Walk the river to Alcântara and end with grilled fish.

**Budget for two:** Stay €700 · Food and wine €430 · Transport and Sintra tickets €150 · Fado and treats €100 · Buffer €120. Total **€1,500**.

**Rain plan:** swap the Sintra day for the Gulbenkian Museum and a long lunch. May is usually mild, but pack a light jacket.`,
  grok: `## The short version

Lisbon in May is a great call. You can see the city and Sintra without turning the trip into a checklist. Five nights, two people, €1,500 works if you sleep outside the postcard centre and eat where the specials board is handwritten.

**Sleep:** Príncipe Real or Estrela. About €130–145 a night. Skip Baixa unless you enjoy paying tourist prices to hear your own suitcase.

**Day 1:** Arrive, walk to a miradouro, dinner at a neighbourhood tasca. Do not book a fancy first-night restaurant.

**Day 2:** Alfama downhill from Portas do Sol. Lunch at a place with no photos on the menu. Fado at a small house: €20–30 each, and worth it.

**Day 3:** Belém early. Monastery first, then the river. One warm pastel de nata is enough; skip the sit-down traps by the water.

**Day 4:** Sintra by train, before 9am. Regaleira first, Pena second. Bring lunch. Sintra is lovely; Sintra at noon in a tour group is not.

**Day 5:** Market morning in Campo de Ourique, riverside walk to Alcântara, final dinner of grilled fish.

**Money:** Stay €680 · Food €420 · Transport and tickets €140 · Fado €100 · Buffer €160 = **€1,500**.

**The honest caveat:** Sintra can be a zoo in May. If crowds drain you, drop it and spend the day in Lisbon with a long lunch. You will not run out of things to do.`,
  deepseek: `## Lisbon: 5-day plan, 2 people, budget €1,500

**Step 1. Fix the big cost first: accommodation.**
Five nights in Príncipe Real, Estrela or Campo de Ourique at €135–140 per night = €690–700. Staying outside Baixa keeps food and transport costs lower.

**Step 2. Build each day around one area.**
1. **Arrival:** settle in, sunset at a miradouro, dinner at a local tasca.
2. **Alfama:** walk from Portas do Sol down through Alfama. Lunch from a specials board. Fado at a small house in the evening.
3. **Belém:** train from Cais do Sodré, monastery early, river walk, pastel de nata.
4. **Sintra:** early train from Rossio, Regaleira first, Pena Palace second, picnic lunch.
5. **Campo de Ourique and the river:** market in the morning, river walk to Alcântara, grilled fish for dinner.

**Step 3. Allocate the remaining budget.**
- Food and wine: €420 (about €42 per person per day)
- Transport, trains and Sintra tickets: €140
- Fado and small treats: €120
- Buffer: €120

Total = €700 + €420 + €140 + €120 + €120 = **€1,500**.

**Step 4. Book early.**
Book the room and one fado night. Reserve Sintra tickets for the first entry slot. Check opening days before you go.

**Check:** the plan leaves little slack if you add expensive tours. If you want one splurge dinner, cut the Sintra tickets and spend a full day in Lisbon instead.`,
};
