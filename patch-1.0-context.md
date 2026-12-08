# PoE2 1.0 patch context and build-impact review

Reviewed: **7 December 2026**. Scope: the current Sand Djinn and Spark-Comet plans in this repository. This is a research snapshot, **not an updated or tested 1.0 build**.

## Source, completeness and confidence

The complete user-supplied notes are preserved separately in [`patch-1.0-source.md`](patch-1.0-source.md). That file is an unchanged copy of the supplied attachment: **1,001 lines, 119,197 bytes**, including the introduction, contents, every section, closing text and source footer. It deliberately retains the original wording, numerical changes, duplicates and ambiguities. Use its raw/source view for the original line numbers; it is not an edited summary.

- Primary source: the user's attachment supplied on 7 December 2026.
- Primary source SHA-256: `EA789E9235F475D3B07F4A22E5CDA161DB569809884163EE2C504AB5DB5658D2`.
- Associated page: <https://legendary-gumption-4dc875.netlify.app/>.
- Claimed patch: **1.0.0, Conquerors of Wraeclast / Full Release**; source publication label: **7 December 2026**.
- The source calls itself an **unofficial English translation of Tencent China notes**. Its footer attributes the material to `poe2.qq.com`, mirrored at `poe2db.tw/cn/Version_1.0.0`. That attribution is recorded, not independently authenticated.
- The mirror was also retrieved through its final Bug Fixes section. The supplied attachment supersedes that retrieval as the preserved source. The downloaded HTML's SHA-256 was `3E39EC87749BE71E4FA5F5ABF960BDCB40197BDFD48FB296103E3319D52789A1`; HTML and pasted-text hashes naturally differ.
- This document, unlike the source archive, contains our analysis. References such as **S661** mean line 661 of `patch-1.0-source.md`. Local website line references refer to the snapshot reviewed on this date; stable section IDs are included where useful.

### What was corroborated, and what was not

An [official GGG release announcement](https://www.pathofexile.com/forum/view-thread/4013917/page/1#p26915436) corroborates the December 11 full release, Acts 5/6, Shadow, Knight, and Conquerors of Wraeclast's broad army/castle theme. **It does not corroborate the detailed numerical balance changes below.** No direct GGG API was used.

There are reasons to retain the translation caveat rather than treating this as final official English data:

- The announcement calls Shadow's second ascendancy **Infiltrator**, whereas the supplied notes say **Stalker**.
- The announcement says Duelist's **Master of Arms** arrives later; the supplied notes list **Weapon Master** among the additions. This is an unresolved availability/timing discrepancy, not merely a spelling correction.
- `Fidelio` appears twice in the new-unique list.
- `Excise` appears both in the new-support list and among unobtainable supports.
- Quatl's Molt's Chaos Resistance is printed as `+17-31% was +17-31%`, despite discussion of an increased roll.

These anomalies are preserved, not silently fixed. All specific 1.0 build conclusions below are **conditional on the supplied balance notes being accurate for the realm we will play**. Current PoE2DB skill pages were useful for identifying our existing skills, but still displayed pre-patch support lists; they are not independent confirmation of the proposed 1.0 compatibility rules.

### Full-source coverage index

All ranges below are inclusive, cover the actual body rather than the duplicate contents entries, and refer to the unchanged archive.

| Source section | Archive lines | Coverage retained |
| --- | --- | --- |
| Header, provenance and contents | 1-27 | Publication label, translation disclaimer and old/new convention |
| Full release / complete six-act campaign | 28-32 | New acts, areas and encounters |
| New Content and Features | 33-248 | Complete item/skill/Lineage/support name lists, realm transition, platforms and features |
| Conquerors of Wraeclast League | 249-264 | Recruitment, supplies, factions, reforging, commanders, castles, challenges and league variants |
| Endgame Changes | 265-275 | Atlas rewards, fragments, failed maps, Doryani options and spirits |
| League Mechanic Changes | 276-279 | Rune rarity, Delirium tablets and Amanamu Omens |
| General Changes and Improvements | 280-295 | Campaign and gemcutting QoL, compatibility UI, bench rename, rendering and audio |
| Player Changes | 296-322 | Ailments, crit, armour break, Archon, movement, dual wielding and revival |
| Ascendancy Changes | 323-357 | Oracle, Tactician, Witchhunter, Blood Mage, Infernalist and Acolyte of Chayula |
| Passive Skill Tree Changes | 358-417 | New keystones/clusters, removals, flask changes and every named notable change |
| Skill Changes | 418-557 | General mechanics, individual skills and the separately qualified Gemling alternate-quality list |
| Support Gem Changes | 558-747 | Complete additions-to-function, removals, renames, conversions and numerical changes |
| Unique Item Changes | 748-795 | All named uniques, granted skills and existing-item/Divine distinctions |
| Item Changes | 796-944 | Alloys, runes, bases, weapon tables, modifiers, jewels and crafting |
| Monster Changes | 945-951 | Bleed duration, first Spirit-gem drop, beast crit and spectre Spark |
| Quest Changes | 952-954 | Retired Interludes and Finding the Forge |
| User Interface Changes | 955-981 | Tooltips, trade, input modes, minions, co-op and display |
| Microtransaction Changes | 982-986 | Availability and renamed skill cosmetics |
| Bug Fixes | 987-997 | All ten fixes |
| Closing and source footer | 998-1001 | Closing statement, source attribution and navigation text |

## Which local builds were assessed

The `.build` support arrays are **recommendation pools**, not proof of simultaneously equipped links. Spark-Comet repeats recommendations across non-overlapping stage ranges. Djinn snapshots mostly use preparation visibility at levels 1-100; the added Kelari alternatives in the later two files use 20-100. Neither convention overrides actual gem requirements.

| Local source | Actual scope |
| --- | --- |
| `Builld Ideas\Sand Djinn\1 to 19 Djinn.build` | Varashta preparation (`Sorceress3`): Spark/weapon spells, ED + Contagion, Ember Fusillade, Orb/Frost Bomb, Arctic Armour, Pounce and Thunderstorm preparation. 28 passive records. |
| `Builld Ideas\Sand Djinn\19 Djinn swap.build` | First Kelari transition: Pounce, Kelari, Thunderstorm and Sniper. 31 passive records. |
| `Builld Ideas\Sand Djinn\20-58 Djinn.build` | Kelari campaign progression with the expanded skeleton/bound-Wasp recommendation pool. 92 passive records. |
| `Builld Ideas\Sand Djinn\58-100 Djinn.build` | The same 92-record target tree, continued support choices and Vulnerability / Efficiency II. It is not a completed Dominion/Offering endgame conversion. |
| `index.html`, `#djinn-gems-campaign`, lines 1585-1798; `#djinn-sources`, lines 2157-2188 | Our custom skill progression, actual recommendation descriptions and planner limitations. |
| `index.html`, `#djinn-gems-blaze`, `#djinn-gems-lily`, `#djinn-gems-phaze`, lines 1803-2129 | Separate attributed 0.5.5 endgame comparisons. Their Offering/Archon/Dominion/Powered Zealot setups are not all equipped in our campaign files. |
| `index.html`, `#pill-early-sand-djinn`, lines 2861-2942; `#breakdowns-sand-djinn`, lines 3097-3164 | Proposed endgame gear, cooldown research, minion-level/crit/damage budgets and jewel plans. |
| `Builld Ideas\Spark - comet\spark-comet.build` | Caster profile (`Sorceress1`), stage-filtered gem recommendations; **`passives` is empty** and the description explicitly disables passive recommendations. Inventory guidance is weapon modifier cutoffs, not a fully equipped item export. |
| `index.html`, lines 1080-1425, `#pill-early-spark-comet` and `#breakdowns-spark-comet` | Spark/Comet, utility and trigger packages; swap essentials; item choices, rune/level/crit plans and a separate Runeseeker example. |

No fresh 1.0 passive-tree dataset was imported. Existing Djinn internal node IDs are not proof that those nodes retain their stats or connections after the overhaul. The Spark planner contains no allocated tree from which to compute an exact passive loss. Neither planner supplies sufficient equipped state for an honest total-DPS or final trigger-rate calculation.

## Main conclusions

| Priority | Build/stage | Conditional finding |
| --- | --- | --- |
| Critical | Djinn endgame | The old **Archon + Dominion + Kelari Command** scaling assumption is no longer safe: damage and command recovery become undead-only, and Dominion changes from a cancelable reduction to a separate less-effect multiplier. |
| Critical | Djinn after first ascendancy | **Muster no longer boosts arbitrary minions**, and the existing Armour Break support route disappears. These are current campaign recommendations, not just distant endgame concerns. |
| Critical | Spark-Comet crit transition | **Pinpoint Critical becomes unobtainable**; crit supply from jewels/tree and Critical Weakness changes. The current item checklist alone no longer demonstrates readiness for Cast on Critical. |
| High | Spark progression | Projectile Acceleration II becomes **Phasing**, including no enemy collisions within 6 metres; III becomes unobtainable. This is not a harmless name update. |
| High | Both | Jewel radius/affix changes and a substantially revised passive tree invalidate old coverage and crit assumptions. |
| Moderate | Djinn opening | ED's lowest-level base DoT falls; Controlled Destruction improves supported spell hits. The opening route is not shown to be fundamentally broken. |
| Mixed | Later support and item options | Feeding Frenzy II and Vorana gain damage, but minion survivability worsens; some caster utility improves. These do not offset the major losses automatically. |

**Recommendation:** retain the idea of starting on the Djinn spell opening provisionally, but do not assume the old Kelari endgame engine or the old Spark crit-swap checklist survives unchanged. Rebuild the relevant support/armour-break/crit plans after final data, before spending on the old endgame assumptions.

## Sand Djinn impact

### 1. Opening spells: mixed, relatively limited direct changes

Local references: opening planner `skills`; `index.html:1589-1678`, `2136-2140`.

- **Essence Drain** (S450): gem-level 1 base DoT falls from 9.2 to 7.8, **15.22% lower**. At gem level 20 it rises from 443.5 to 454.8, **2.55% higher**. These are gem levels, not character levels. The source does not give the intermediate progression, so it does not establish a uniform 15% nerf to our entire level 6-18 ED stage.
- **Controlled Destruction** (S595): 25% -> 30% more spell hit damage gives **4% more damage relative to the old supported hit**, all else equal. This applies to our recommendations for Spark, Firebolt, Freezing Shards, Lightning Bolt and Ember Fusillade. It does **not** buff ED's DoT; our actual ED supports are Zenith I and Chain I, not Controlled Destruction.
- No direct numerical change is listed for our ordinary Unleash, Zenith I, Magnified Area I, Overabundance I, Chain I, Frost Bomb or weapon-spell recommendations. Absence of a note is not a promise of unchanged final data.
- The Spark projectile reduction, Contagion area reduction, Ember changes and Arctic Armour quality reduction in S499-557 are **Gemling Legionnaire's Advanced Thaumaturgy alternate-quality changes**, not baseline Varashta changes. Do not apply those numbers to this opening.
- Living Lightning is included in the broader triggered-support damage-type clarification (S559). Our Thunderstorm is already a spell; the text does not establish a numerical nerf to its utility or justify a new leveling requirement.
- Withered becomes increased **DoT taken** instead of increased **chaos damage taken** (S309). ED DoT remains in the affected damage category if Withered is actually applied. Chaos-hit damage does not. Do not assume owning a Withered Wand automatically establishes a particular Withered debuff uptime.
- The tree removes most crit increases and changes small chaos passives to 13% from 7% (S384, S417). Our opening tree includes spell-crit IDs, so it needs remapping; the global chaos-node buff cannot be added to our damage without verifying which nodes are actually taken.

### 2. Muster: the minion collection no longer automatically scales Kelari

Source: **S661**. Local references: Kelari's actual `SupportGemMuster` in all three post-trial planners; `index.html:1584`, `1685-1690`, `2141`, `2148`, `2184`.

The old effect was 7% more damage per different reviving minion type. The proposed effect applies **only to supported undead minions**, and counts **only different reviving undead minion types**.

The current [Kelari page](https://poe2db.tw/us/Kelari%2C_the_Tainted_Sands) describes an invulnerable Sand Djinn and classifies its monster as **Humanoid**, with `earth_elemental`, `humanoid`, `sand_blood` and other tags, not an undead classification. Unless 1.0 explicitly changes that classification, **Muster should no longer supply damage to Kelari**. Merely summoning more skeleton types does not solve the recipient restriction.

This affects the planned level-36 Muster addition even before an Archon build exists. Bidding, area-choice and Heft recommendations are separate and have no stated removal here. Execute II and the two Lineage options remain candidates rather than automatic replacements; socket limits, acquisition and compatibility must still be checked.

For the skeletons, Muster may remain useful, but the count must be rebuilt from eligible active undead types. The website's old **eight types = 56% more** example cannot simply be carried forward. The [Bloodthief Wasp page](https://poe2db.tw/us/Bloodthief_Wasp) classifies the original creature as **Beast**, with insect/flying tags. We have **not verified whether binding it as a Spectre supplies an undead classification in 1.0**. Do not assume either that every Spectre counts or that the original monster category conclusively determines the bound skill's rules.

The correct local parent remains `Metadata/Items/Gems/SkillGemSummonSpectre`, not capture-only `SkillGemBindSpectre`. This identity correction is distinct from the pending 1.0 eligibility check; no new metadata ID has been inferred.

### 3. Armour-break delivery needs redesign

Sources: **S302-304, S383, S565-566, S583, S657-658, S737**.

- **Armour Break I/II/III become unobtainable**, and existing copies gain Break Endurance's effect. Keeping an old gem is therefore not a way to retain the old hit-based break source.
- The affected actual recommendation families are `SupportGemSplinter`, `SupportGemSplinterTwo` and `SupportGemSplinterThree`: Sniper in the 19-swap file, plus weapon Warrior, Sniper, Reaver, Brute and bound Spectre in both later files.
- **Mark for Death** changes from generating armour break equal to 10% of physical hit damage to **30% increased armour break taken**. Rank II similarly changes 15% of hit damage into 40% increased break taken. Our Pounce uses rank I (`SupportGemSingleOut`). It can amplify a functioning break source but no longer creates that source by itself.
- Passive-tree armour-break sources are removed. The endgame comparisons' **Splintering Force** fallback (`index.html:1896`, `2128`) must be reverified rather than treated as the obvious replacement.
- **Armour Demolisher** now supports hitting skills, but that does not make it an independent armour-break generator. The later Brute's default Armour Break III + Armour Demolisher II combination is therefore affected directly.
- **Brittle Armour on Frost Mage** remains a useful candidate to investigate: the source adds cold-hit damage taken to the fully broken armour it inflicts. Our existing option was based on freezing enemies. Verify the 1.0 freeze/full-break condition, boss uptime and category rules before relying on it to replace all the removed sources. The added cold-damage magnitude is not stated, so no numerical cold buff is calculated.
- **Uul-Netol's Embrace** is already an optional endgame watchlist alternative, not a current campaign support. Its armour break drops from 20% to 5% of chaos damage: **75% less break generated from the same chaos hit**. That is not a 75% damage nerf, and it is not a cheap guaranteed fallback.
- Once actually applied, armour break/full break duration rises **12 -> 15 seconds**. Fully broken armour's physical damage taken becomes **25% increased instead of 20%**, and Sundered Armour becomes **25% more instead of 20%**. These debuff improvements do not help while the build cannot apply them. With no other increased-damage-taken modifiers, the former alone is 1.25/1.20 = **4.17% more physical damage**, not a 25% total-build buff.

### 4. Archon/Dominion: the old endgame model cannot be reused

Sources: **S312, S392**. Local references: endgame comparison rotations at `index.html:1897`, `2009`, `2128`; proposed cooldown model at `2930`; Dominion reference at `3766`.

Archon of Undeath's 25% more damage now targets **undead minions only**. Its old **200% more command cooldown recovery** becomes **100% increased command cooldown recovery for undead minions**. This changes both eligibility and how the stat combines with other recovery.

Given Kelari's current classification, the expected result is loss of those two benefits for Kelari, subject to final 1.0 classification. The separate **100% more maximum number summoned by temporary minion skills** is explicitly retained in the notes. Do not describe Archon as having no possible remaining effect on Djinn clones without checking the clone skill's classification and cap.

Dominion's downside becomes **65% less Archon effect**, replacing **50% reduced effect**. The website's plan to cancel the old downside with 50% increased effect no longer works:

- Previously, with just those modifiers: 100% - 50% + 50% = **100% effect**.
- Proposed, with the same 50% increased effect: 150% x 35% = **52.5% effect**.

That is an illustrative effect calculation, not total DPS. Other modifiers and affected buff components must be handled individually. Increased effect also cannot make an ineligible minion eligible.

The old proposed `5-second base / 122% increased recovery / Archon x3` comparison must be retired as a planning assumption. It combines saved-tree recovery with proposed extra routing and the old Archon multiplier. The new rule cannot be modeled by merely replacing x3 with x2: it is additive increased recovery, scaled by buff effect, and restricted by minion type.

This particularly undermines paying for Dominion, Archon-duration crafting or an Offering-trigger belt **for the purpose of accelerating Kelari**. It does not prove that our current campaign already loses a permanent Archon buff: the campaign has no Offering skill and the advanced rotation is in separate comparison panels. Do not substitute Xipocado's Soul Core of Dominion for the notable in this analysis; the similarly named augment is a separate command-damage source.

### 5. Critical Weakness also hits Kelari's critical scaling

Source: **S301**. Local references: the Kelari page's innate Critical Weakness, `index.html:2009`, `2869`, and `#djinn-crit-breakdown`.

Each stack changes from **+1% base crit** to **+1 percentage point crit chance**, no longer amplified by percentage crit increases. The default stack cap halves **20 -> 10**, while duration doubles **4 -> 8 seconds**.

Longer duration helps maintenance, but the new mechanic offers a much lower ceiling for a build using high increased crit chance. This is relevant to Kelari directly, not just Spark. Gear's increased critical chance can still scale the underlying base chance; it just cannot multiply the new debuff contribution. Recalculate before spending on the old critical-stat priorities. No exact Kelari crit probability is asserted because final tree, equipment, stack uptime and eligibility remain unresolved.

### 6. Recent support changes: what remains useful

| Current choice | Source change | Build consequence |
| --- | --- | --- |
| Feeding Frenzy II on Sniper, Arsonist, Reaver, Storm Mage and bound Wasp | S624: damage **30 -> 35% more**; damage taken **15 -> 30% more** | Relative outgoing multiplier improves **3.85%**; relative incoming damage rises **13.04%**. More deaths can offset the damage gain and disrupt roster uptime. Not recommended for invulnerable Kelari, and not present on our custom Frost Mage. |
| Vorana's Siege on Kelari | S743: isolated-target hit bonus **20 -> 25% more** | **4.17% stronger supported hits** versus the old bonus when the target is isolated. Does not solve Muster or cooldown loss. |
| Kurgal's Leash / Execute II | No direct change listed | Remain candidates; retain acquisition/condition checks. Unholy Might's extra-chaos hits no longer automatically benefit from the old generic Withered effect. Our current files do not establish Withered uptime. |
| Brutus' Brain on Cleric | S587: unobtainable | The newly added Cleric has **only this option** in our two later files; it needs a fresh-league replacement plan. The notes do not say existing copies are deleted. |
| Overcharge on Storm Mage | S666: renamed **Overamplify** | Display/metadata review needed, not evidence of a numerical shock nerf. Do not invent a replacement item ID from its name. |
| Brittle Armour on Frost Mage | S583: additional cold-hit damage taken | Potential buff, magnitude omitted; see armour-break discussion. |
| Multishot II, Rapid Casting II, Minion Mastery, Last Gasp, Bidding II, Heft | No direct change listed | No reason in this text alone to remove these recommendations. Rapid Casting **III** is the renamed gem, not II. |
| Brutality III | Renamed Brute Force and loses its ignore-reduction chance | Already removed from our custom Kelari pool before this review. Not a current equipped loss; Kelari's **Brutality command** is not this support. |

Persistent-minion quality now also affects commanded skills (S429): potentially helpful where a relevant quality stat exists, but not a blanket 20% damage buff. Companion revival becomes a separate 15-second timer; ordinary minions stay at 7.5 seconds (S322). Do not apply the Companion delay to every skeleton or to invulnerable Kelari.

### 7. Endgame comparisons and gear budgets

- **Refutation becomes unobtainable** (S482), affecting the ds_lily comparison's defensive utility, not an actual custom campaign row.
- **Fire Penetration** is converted to Elemental Penetration (S625); inspect the Blazeworks Fire Djinn comparison separately.
- **Rapid Attacks II** falls from 25% to 20% increased attack speed (S692), relevant to comparison minions with that support. The campaign damage plan should not inherit every comparison's changes.
- **Powered Zealot spectre Spark can hit flying enemies** (S951), a targeted improvement to those comparisons, not a Bloodthief Wasp buff.
- New jewel rules threaten the `#djinn-crit-breakdown` and Time-Lost coverage plans: radius is reduced, and the blanket jewel crit-chance-removal wording requires checking minion-specific and radius-granted affixes in final data. It is not justified to retain the old minion jewel bonuses as guaranteed, or to delete them based only on an assumed interpretation.
- No direct change is listed for the planned rare minion-level rolls, Genesis minion-level belt, Kurgal's Leash, Vis Mortis or ordinary command-damage augments. Their absence from this list does not validate availability, exact 1.0 values, or the amplified +17-level aspiration.
- The new support names **Puppet Master I/II** do not specify mechanics. Do not equate them automatically with the existing sceptre Puppet Master stack effect or budget unlisted benefits.

## Spark-Comet impact

### 1. The crit-based swap needs a new readiness calculation

Sources: **S301, S384-386, S441, S675, S923**. Local references: `index.html:1138-1160`, `1267-1287`, `1371-1409`, `2514-2546`, `3005-3047`; Spark planner `SupportGemPinpointCritical`.

Pinpoint Critical is listed as **unobtainable**. Our actual recommendations use it on **Spark, Orb of Storms, Comet, Cast on Elemental Ailment and Cast on Critical** in the later stage bands. Both those recommendations and the Maligaro note saying "perfect with Pinpoint" need future revision.

This does not say Maligaro's fixed 250% critical damage bonus has been changed. It says the planned support synergy is unavailable for new acquisition. Removing a support from the trigger package affects the supported payload; losing crit chance on the triggering Spark can also reduce Cast on Critical activation. Those are related but distinct effects.

The source also removes/replaces most tree crit increases and removes crit-chance modifiers from jewels. Our regular-jewel and Time-Lost spell-crit budgets are no longer dependable. Critical Weakness's new cap and non-base treatment further weaken the old route to high crit.

**Charge Regulation** changes Power Charge scaling from 24-26% **more** to 27-30% **increased** crit chance (gem levels 14-20). It is **not in our current Spark planner**; it must not be presented as a directly equipped loss. It matters if considered as a replacement crit source.

There is **no direct numerical Cast on Critical, Cast on Elemental Ailment, Comet, Boundless Energy or Energy Retention nerf stated** in the supplied notes. The risk is the crit engine and support/gear ecosystem. Neither an exact trigger-rate loss nor "the build is dead" can be concluded from this text alone.

The current four essentials are Maligaro's Virtuosity, Adonia's Ego +3, Sacred Flame and 45 Spirit on body/amulet. The site also still calls Mageblood + Legacy of Diamond a prerequisite in the next table. These are **existing planning requirements**, not proof that the new build can sustain crit or fit its reservations. No direct Mageblood or Legacy of Diamond change is listed; this is not a guarantee of affordability or an unchanged final interaction.

### 2. Spark's projectile support progression changes materially

Sources: **S683-685**. Local references: Spark planner `SupportGemAccelerationTwo` / `SupportGemAccelerationThree`, website slot [3] at `index.html:1273`.

- Acceleration I changes **40% more speed -> 40% increased speed**. With no other speed increases the numbers coincide; with existing increased speed the new modifier contributes less than the old multiplicative one.
- Acceleration II becomes **Phasing**, loses 40% more speed and its 40% pierce chance, gains 40% increased speed, and prevents projectile collisions with enemies **within 6 metres**. Do not treat it as the old clear/close-boss support under a new name. Spark's actual hit coverage, distance reference and return paths need testing.
- Acceleration III is unobtainable. The old II -> III stage upgrade cannot be followed as written.
- Vilenta's Propulsion and Trickster's Shard have no direct changes listed, but they are Lineage acquisitions, not guaranteed cheap substitutes.
- The "+3 rather than +4 Spark projectiles" entry belongs only to **Gemling alternate quality** (S499-557). Our `Sorceress1` profile is not subject to that change merely for using Spark.

### 3. Adonia, Sacred Flame and swap resources

Source: **S478**; local swap table `index.html:2514-2536`.

Pinnacle of Power no longer gets five seconds of buff duration per consumed Power Charge; it has a **fixed 12-second base duration**. Relative to the stated old per-charge duration, one charge would give 5 -> 12 seconds, two 10 -> 12, three 15 -> 12, and four 20 -> 12, before any other duration modifiers. Therefore this is not uniformly a duration nerf at every charge count.

There is **no stated removal of the +3 spell-level roll or the local table's 15% more spell damage per consumed charge**. Reduced maximum-charge access on the tree can nevertheless lower the number consumed and hence the attainable buff if the eventual tree relied on those nodes. The current Spark planner has no passive allocations, so no exact lost charge count is known.

Sacred Flame's **Gain (40-60)% of Damage as Extra Fire Damage** line has no direct change listed. Do not import its different allies-only gain line into our caster analysis.

There is no direct change listed to the body/amulet's **45 Spirit requirement** or the trigger gems' base reservations. Still recheck the complete post-swap budget across both weapon sets, including other active skills. The website intends Cast on Critical to **replace**, not accompany, Cast on Elemental Ailment (`index.html:1390-1402`).

Against the Darkness's keystone Spirit roll falls **8-12 -> 6-8**, and radius coverage shrinks (S907-908). This matters if using that jewel to meet reservations; it does not by itself prove the four-item essentials fail.

### 4. Runeseeker/runes: recalculate the whole wand, not just one nerf

Sources: **S492, S784, S802, S808, S816-825**. Local references: `#spark-comet-wand-examples`, `#breakdowns-spark-comet`.

- Runeseeker's Call changes socketed rune effect **200% increased -> 100% increased**: absent other effect modifiers, rune magnitudes scale by **3x -> 2x**, a one-third reduction for an unchanged rune.
- Legacy of Runeseeker's Call changes **75% -> 65% increased rune effect** on wands. Existing level/crit/rune projections require recomputation, not subtraction of 10% from final damage.
- Aldur's Legacy runes cannot be socketed into their **same-named source unique**. Do not plan to put Legacy of Runeseeker's Call into Runeseeker's Call. The notes do not specify every existing-socket migration outcome.
- Desert, Glacial and Tempest rune gains for wands/staves rise from **6/8/10/12% -> 12/14/16/18%**. Iron spell damage rises **20/25/30/35% -> 25/40/50/60%**; Saqawal extra damage per element rises **5% -> 7%**. These can offset some lost rune amplification, but not for all rune choices.
- Illustrative, **not our complete wand**: a top elemental rune at 12% x 3 previously contributed 36%; at 18% x 2 it contributes 36% again. A rune whose base effect is unchanged would instead lose one third in that simplified setup. Additional effect sources, rounding and socket choices must be modeled separately.
- The Stars Answer gets higher base crit and larger radii; level-20 small-star physical/cold components change **240-361 -> 245-368** each, and large-star components **361-451 -> 394-592** each, with lower per-level scaling. These are that **granted skill's** improvements, not a Spark or Comet base-damage buff. Our wand screenshot alone does not establish its contribution to equipped damage.

### 5. Utility, recovery and other current recommendations

| Existing choice | Source | Consequence |
| --- | --- | --- |
| Controlled Destruction on Orb/Arctic Armour | S595 | 25 -> 30% more spell hit damage; **4% relative hit buff**, not a mitigation increase |
| Frost Bomb Potent Exposure | S678 | 20 -> 30% increased Exposure effect; stronger relevant resistance debuff, not automatically 10% more total DPS |
| Cooldown Recovery I/II on utility skills | S596-597 | Increased recovery **25 -> 30% / 30 -> 40%**; stronger utility availability, no stated change to mana costs |
| Flame Wall Fortress II | S627 | Loses its 20% less-area penalty; coverage improvement, not a stated damage multiplier |
| Spark Rising Tempest | S709 | Same 12% more per qualifying element, window **4 -> 8 seconds**; easier maintenance, not a doubled damage bonus |
| Mana Remnants / Siphon Harmonic Remnants I/II | S636-637 | Pickup range **35 -> 40% / 60%**; II loses its 20% chance for an additional remnant, so collection convenience improves while generation may worsen |
| Mana Remnants Remnant Potency I | S699 | Effect **20 -> 25%**, support level/tier **2 -> 3** in the translation; cutting progression needs revalidation |
| Remnant Potency II / III | S700-701 | II becomes **Remnant Resonance**, **40% after 5s** instead of **30% after 4s**, level/tier **3 -> 5**; III unobtainable |
| Frost Bomb Uhtred's Rite | S733 | Bonuses now require use of the respective flask in the past **8s**, not continuing flask effect; check actual usage/uptime |
| Galvanic Field Bounty, website-only | S577-578 | I gives 5 charges immediately and 10 after 4s per qualifying kill; II unobtainable. This row is not in the actual Spark planner. |
| Second Wind | S712 | Description-only wording update; not evidence that triggered Comet newly becomes eligible |

The planner's old Remnant Potency family uses `SupportGemInterlude`, `SupportGemInterludeTwo` and `SupportGemInterludeThree`; Harmonic Remnants uses `SupportGemDissipate` / `SupportGemDissipateTwo`. Names alone must not be used to guess new metadata IDs.

Uhtred's Constellation loses triggered compatibility and gains a 150% cost multiplier (S732), but **it is not currently recommended here**. Do not confuse it with our Uhtred's Rite, Exodus or Omen. Likewise, Mana Flare's self-use restriction is not a direct removal from our present package.

### 6. Alternative gear and crafting priorities

- **Doedre's Tenure** (`index.html:2609-2610`, S759): new versions replace 15-25% reduced cast speed with **+0.1 total spell cast time**. The early-item note is stale for new drops. The practical penalty depends on the spell's base time and other modifiers, so it is not a universal 10% or 25% slower result. Existing items are explicitly unaffected.
- **Nightscale** (S778): crit chance **30-50 -> 30-40%**. Its recent-crit mana-regeneration option becomes harder to evaluate alongside the broader crit changes; no separate mana-regeneration nerf is stated.
- **Cast-speed rare tiers** (S933-935): jewellery **25-28 -> 21-24%**, wands/foci **33-35 -> 28-30%**, staves **50-52 -> 43-48%**; lower tiers also adjusted. This can affect Spark hit frequency and feel, but is not a percentage reduction to final cast rate by itself.
- **Amulet spell damage** rises **27-30 -> 39-45%** at T1, and elemental/chaos ring damage **27-30 -> 35-40%** (S928-932). Compare these additive gains against lost cast speed and crit; do not treat them as equivalent more multipliers.
- Gloves gain ordinary crit-chance rolls and lose ordinary crit-damage-bonus rolls (S902-903). This does **not** establish removal of Maligaro's unique fixed bonus. A rare glove is an alternative item, not an extra affix on Maligaro.
- The site already warns that extra critical damage does not raise Maligaro's fixed bonus. "Double crit damage + crit chance" jewel shopping is especially unsuitable to copy blindly into this exact swap: crit chance is removed and the remaining critical-damage value still depends on which gloves are worn.
- No direct change is listed for Temporalis, Devouring Diadem, Cloak of Defiance, Waveshaper, Dream Fragments, Lavianga's Spirits or the key gem-level modifiers. These are **not independently revalidated** by omission.

## Shared systems, progression and uncertainty

### Jewels, tree and crafting

**S907-923:** all passive-radius jewels, including uniques and existing items, receive **30% reduced radius**. This is a radius modifier, not a guaranteed 30% fewer allocated nodes or 30% less character damage. Replot Time-Lost, From Nothing and other radius-dependent plans on the new tree. Spark's From Nothing / Eldritch Battery or Blackflame Covenant options and Djinn's From Nothing / CI option need actual placement checks.

Ancient Potent Liquid Sorrow's Large-radius upgrade gains **25% reduced effect of covered small passives**; this should not be silently applied to the separately listed Ancient Potent Liquid Melancholy / Very Large recipe without confirmation. Contempt's extra allowed prefix/suffix effects become fractured. That does not, by itself, say all five-mod jewels are impossible.

Liquid Despair no longer supplies the old jewel crit outcomes; Sapphire outcomes become duration and Emerald outcomes ailment magnitude. Liquid Fear's crit-damage outcomes become general. These changes and new fracture rules require recipe updates before investing in the old jewel plan.

Fracturing Orbs now require at least four **splittable** modifiers; Desecrated modifiers explicitly cannot be split (S800-801). Do not assume the old count of four total modifiers suffices. New league reforging offers fractured replacements, but the notes do not give enough pool/rule detail to promise a deterministic alternative craft.

### Defences, sustain and campaign

- The charm-slot ceiling rises **3 -> 6**, while belt implicits shrink **+1-3 -> +1-2** (S300, S927). The ceiling is not six automatically unlocked slots; recompute real access and charm charges.
- Corrupted Blood's new stored-life-loss mechanic (S297) is materially different from the old DoT assumption. Check mitigation/removal and actual life/ES interactions before relying on old defensive summaries; do not invent a CI immunity or mana interaction from the text.
- Flask passives get stronger charge/recovery numbers and move several bonuses to fixed-duration conditions (S377-380). Those are potential sustain tools, not free stats without allocation. Swift Alloy loses belt charges-per-second (S798), and Melting Maelstrom is limited to one effect instance (S776); neither is a demonstrated equipped loss in our two planners.
- Freeze/Pin on uniques can be consumed three times before ending by default (S308), potentially improving interacting setups. This does not itself increase freeze buildup or guarantee Frost Mage can freeze bosses.
- The new Withering Collapse keystone restores Withered scaling for chaos hits but forbids DoT (S361). It is a research option, not a drop-in recommendation for an ED opening or an unverified minion setup.
- Totems/other proxies now use player skill cooldowns and can consume charges/infusions; totem skill use costs must be paid (S427-428). Neither custom build currently has a totem package. Do not infer this generic proxy wording removes Kelari's minion command cooldown system without skill-specific evidence.
- The six-act campaign replaces Interludes (S28-32, S953). Our "Act 4 / interludes" route, old event rewards and old full-campaign timing are not launch-route guarantees. Rattlecage's first kill now supplies an Uncut Spirit Gem (S947); that is an acquisition opportunity, not an extra support socket or free reservation.
- Varashta and the current caster's Sorceress profile have no directly named ascendancy changes in the supplied Ascendancy section. The large Infernalist/Blood Mage/Oracle changes must not be incorrectly assigned to them.
- The supplied notes keep existing Early Access characters/items accessible while closing character creation there. They do not promise a transfer of those characters, legacy gems or already-crafted items into the new challenge league.

### Relevant bug fixes and display limitations

S990 fixes Skill Speed application for some skills that are neither attacks nor spells. The list does not identify a Kelari command-specific gain, so no new throughput multiplier is assumed. The remaining explicit fixes concern Skipping Stone, crossbow shards, channel costs, Chayula, Azmeri empowerment, Voltaic Barrier, shield tags and Sorcery Ward: no direct Spark/Comet or bound-Wasp fix is established.

New support-compatibility tooltips and support-granted-skill stat views (S284, S957, S972) should make launch verification easier. They do **not** prove that our custom bound-Spectre or Lineage recommendation entries now render. File representation, in-game recommendation markers and mechanical compatibility remain separate checks.

## Follow-up order before changing the builds

1. **Verify final realm-specific data.** Resolve the translation discrepancies; obtain updated gem names/IDs, tree and undead eligibility. Keep this archive immutable and append later findings separately.
2. **Repair Djinn's actual post-trial plan first.** Replace Kelari's nonfunctioning Muster assumption if confirmed, establish a real armour-break source, and replace the fresh-league Cleric's Brutus' Brain-only recommendation. Include the 19-swap Sniper when revising Armour Break, not just the two later files.
3. **Reassess Kelari endgame investment.** Test command cadence, clone behavior and critical chance without the old Archon/Dominion engine before buying the anoint, Archon crafts or cooldown rings. Do not label an untested alternative as an Arbiter-ready build.
4. **Rebuild Spark's crit and projectile plan.** Replace Pinpoint/Acceleration III recommendations, evaluate Phasing versus alternatives, and measure Spark crit plus Comet trigger cadence with affordable gear. Use the existing ailment-trigger stage only if its own rate, cost and Spirit budget work; it also currently lists Pinpoint and needs review.
5. **Recalculate the swap loadout.** Check actual charges and 12-second Pinnacle uptime, both weapon sets' Spirit, rune legality/effect, mana recovery and casting speed. Keep the four essentials and separate Mageblood requirement as questions to revalidate, not sufficient conditions.
6. **Remap trees/jewels and then update the website/planners together.** Remove obsolete cutting targets, rename changed supports using verified metadata, revise numerical notes and separate historical source comparisons from current guidance. Only then validate changed planner JSON and run the prescribed manual sync.

**Scope of this review:** only the source archive and this analysis were added. No website, planner, game copy or existing research file was intentionally changed; no sync, commit or push was performed. The source is complete, but build performance and 1.0 in-game behavior remain untested.
