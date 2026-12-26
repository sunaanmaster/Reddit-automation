# `warmup-autopilot` — what's new since `main`

_Last updated 2026-12-26 · everything below is **in production** (main = this note's commit after today's ship). The 25 Dec, 24 Dec, 22 Dec and 20 Dec agent changes need UPDATE.bat on the server. The account health check is **on for every account** once the server is updated._


## Project replies read more like a member, and can be fact-checked (new — 26 Dec, Engage)
- Project replies now follow the same lessons as warm-up comments: no "it's not X, it's Y" phrasing, no tidy summing-up line, and the plainer version is preferred over the polished one.
- When the analysis says to mention the company softly, every version now names it — before, the company was often left out.
- Replies no longer add "disclosure" lines, and only say things about the company that its own knowledge says.
- Each knowledge link now keeps the text of the page itself, so a reply that points to a company guide describes what the guide really says.
- A new **Verify claims** button on each draft checks every claim against the company's knowledge first, then searches the web for anything else. If a claim fails, it writes a corrected version next to the original so you can pick.

## Account health check (new — 25 Dec, agent + Engage, ON for every account)
- During warm-ups the agent now notices Reddit's "this account has been banned" banner and flags the account. The first time, it opens the inbox as the banner suggests and saves Reddit's message.
- Every 3–6 warm-ups it hovers its profile picture. If Reddit shows its "server error" bar (the usual sign of a shadowban), it flags the account, closes the bar and does not open the profile.
- Otherwise it opens its own profile from the menu, spends 20–60 seconds there like a person, and reads karma (including post/comment split), contributions and account age.
- Brand comments' view counts are read from the profile and written into the project's sheet ("Views" and "Views updated" columns).
- A new flag shows as a red notice on the account card with a "Seen" button, then becomes a small badge. Flags are also categories you can filter by. The account keeps working — you decide.
- Each account now moves the mouse its own way, and the agent no longer uses the old Reddit layout at all.
- Fixed after the first test on a healthy account: it now finds "View Profile" on every account, finds the brand comment's row in the sheet even when Mention ID is blank, and closes the profile menu when it comes back to the feed instead of scrolling with it open.

## New accounts fill in their own Reddit name (new — 25 Dec, agent)
- An account added without its Reddit username now picks it up from the page during its first warm-up session — nothing extra is opened.
- It happens once per account. After that the name is known and the usual "is this the right account" check is back on.


## Warm-up comments sound like a fan, not a writer (new — 24 Dec, Engage)
- Warm-up comments were reading as AI-written: tidy little analyses that "corrected" the thread, often in the shape "it's X, not Y".
- They now react the way people do — agree and add their own bit, share a small moment, or make a quick joke — in short, plain, casual words.
- Any version built on "X, not Y" or "the real issue is…" is thrown out before it can be posted.
- Warm-up comments are now at most 20 words, whatever the community's long comments run to. Brand replies are not affected.
- When choosing between versions, the autopilot now prefers the short, plain, slightly funny one over the polished one.

## Each account keeps its own window size (new — 24 Dec, agent)
- The agent used to make every browser window full-size. On the server that made every account the same 1024×728 window, whatever screen its profile was set to — one more thing the accounts shared.
- Now each window fits its own profile's screen. Most fill it, some are a little smaller, and each account always gets the same size.
- The older Wasim profiles and Short clips FB now have their own screen sizes in AdsPower too.
- The server's remote-desktop screen needs to be at least 2560×1440 for the biggest profiles to get their full size.

## The autopilot can reply to a top comment (new — 24 Dec, Engage + agent)
- Accounts that earn a lot of karma mostly reply to one of the first comments on a busy post, with one short line that adds to it. The autopilot can now do the same.
- It is **off for every account** until switched on. On an account's Autopilot tab there is a new **Replies** switch, and a **Run a reply now** button to try one.
- Replies only go to communities you tag **Reply** on the Communities tab, and only once the account has joined them. Tagging Reply also tags Browse and Follow, so the account joins first.
- It picks posts 8–45 minutes old that are filling up fast, and answers one of the first comments Reddit shows. It never answers the post's author or one of our own accounts.
- It writes one plain sentence that builds on the comment, and skips politics, religion, tragedy and anything mean.
- Every usual rule still applies: karma holds, the account's rhythm, and never two of our accounts in one thread.
- Not yet tried on live Reddit. The first test is on Wasim 3.

## Account categories (new — 22 Dec, Engage)
- On the Accounts page you can create your own categories (name and colour), put many accounts into one at once, and filter the list by one or more categories — or show the accounts with no category.
- Categories can be renamed, recoloured, reordered and deleted; deleting one simply takes it off every account.

## A comment box in the logins vault, and easier pick-lists (new — 22 Dec, Engage)
- Each account's logins popup has a **Comment** box for anything worth remembering. It is encrypted like everything else there.
- Clicking a Provider or 2FA email box now shows every value used before, and Chrome no longer covers it with its own saved-password popup.
- Fixed: saving or clearing an account's separate remark comment used to erase that account's stored logins. It no longer does.

## The agent reads which Reddit account is signed in without visiting a profile (new — 22 Dec, agent)
- Reddit writes the signed-in username into every page. The agent now reads it from whatever page it is on, so its "is this the right account?" check works everywhere and never has to open a profile page to find out.

## A bot self-check you can switch on per account (new — 20 Dec, agent + Engage)
- On an account's Autopilot tab there is a new **Bot self-check** switch, off by default. When it is on, each warm-up or comment also runs a public bot test in a separate tab of the same browser, before and after the Reddit work, and Activity → Details shows whether it looked human or which signals fired.
- The Reddit tab is never touched by the test, and a test that breaks never fails the job.
- Engage also has a small Reddit-like **test page** that outside bot detectors (Google reCAPTCHA and others) can score while the agent scrolls, joins and comments on it. It only runs on a development machine, not on the live site. It now also includes Cloudflare's "verify you are human" check and the open-source BotD check.
- Each self-check also notes what the browser tells websites about the computer — screen size, sharpness, window size and graphics card — so profiles can be set to match a real laptop.

## An encrypted vault for each account's logins (new — 21 Dec, Engage)
- There is a central **Credentials** page (Accounts → Credentials, owner only) that lists every account in one place, and a **Credentials** card on each account's Settings tab. Both open the same editor in a popup — clicking an account no longer jumps into its profile page.
- The logins are laid out as two matching sides, **Gmail** and **Reddit**, each with the same five things: who the login is with (its "provider"), the email address or username, the password, the email that holds its 2FA authenticator, and the 2FA key itself. Everything is stored encrypted; the owner clicks to reveal, and every reveal is logged.
- **"Same as Gmail / Same as Reddit"**: when the two sides share details — the same provider, password or 2FA inbox — tick those fields and copy them across in one click instead of retyping.
- **Shared pick-lists**: once you type a provider name or a 2FA email on any account, it is offered as a choice on every other account, so the same few values stay spelled the same way everywhere.
- The Reddit **username** is the one thing kept in plain text (the posting agent reads it to be sure it is signed into the right account). The Reddit password and 2FA are stored for your reference only — nothing uses them to log in, so they leave no trace of automation.
- A one-click **import** reads the logins already written in each account's notes and fills any empty field, without overwriting anything. The plain text stays on the server; the preview shows only which fields would be filled, never a value.

## New profiles skip RCN internet addresses (new — 20 Dec, Engage)
- When a new AdsPower profile is created, Engage first checks which internet provider its proxy comes out on. If it is RCN, the profile is not created and the form says why: Cloudflare's "Verify you are human" check asks every RCN address we tried for a tick, while Comcast and Virgin Media addresses pass without one. Existing accounts on RCN are left as they are.

## No forced clicks (new — 20 Dec, agent)
- If the agent's mouse cannot land on a button (the comment Submit button, for example), it now stops and records the failure instead of forcing the click. A forced click can give the account away as automated. Nothing is posted when this happens.

## Posts behind Reddit's 18+ question are skipped (new — 20 Dec, agent)
- When Reddit asks the account to confirm its age before showing a thread, the agent no longer gets stuck: it skips that comment and says why. It never answers the age question.

## The agent passes a strict bot test (new — 19 Dec, agent)
- We tested the agent on deviceandbrowserinfo.com, a public test that checks whether a browser is being driven by a program. Before, it said "You are a bot" for three reasons. All three are fixed; Wasim 8 now passes both of its tests, the same as a browser opened by hand.
- **The mouse moves like a hand.** It used to jump straight onto a button. It now travels there along a slightly curved path, slower at the start and end, sometimes overshooting a little. This applies to every click: Join, upvote, the comment box, Submit, search results.
- **Shift is pressed for capitals and symbols.** The agent typed capitals, "?", "!" and "@" without ever pressing Shift, which a real keyboard cannot do. Comments and searches now hold Shift for them.
- **A hidden timing signal is gone.** Being connected to the browser made it record extra detail on every page error, which a page can measure. The agent now switches that off in every tab.
- **Select-all matches the profile.** Clearing the search box used Ctrl+A because the server runs Windows, even in profiles that present as a Mac. It now uses Cmd+A on Mac profiles.
- **Long scrolls are scrolled, not jumped.** Going back to the top of a post, or to something far down the page, now flicks the mouse wheel instead of jumping there instantly.
- We do not know whether Reddit runs checks like these; the agent now passes them either way.

## The account check before a comment ignores ads (new — 13 Dec, agent)
- Before posting, the agent checks the right account is signed in. On 12 Dec it read the name of an advertiser (Fly.io) from an ad on the thread instead, and refused to post. It now ignores ads and only trusts the parts of the page that always show your own name. A real wrong account is still caught.

## Failed comments show their screenshot in Activity (new — 13 Dec)
- Activity → a failed comment or reply → **Details** now shows the screenshot of what the browser showed when it failed (click for full size), the page address, any pop-up that was on screen, and the agent's last log lines (folded). Kept 14 days.

## Slow pages get a second try; failed comments leave a screenshot (new — 11 Dec, agent)
- If a Reddit page takes too long to open on the way to a comment, the agent now waits a few seconds and tries once more instead of giving up on the comment. A slow r/rockstar page cost a comment this way on 11 Dec.
- When a comment or reply fails, the agent keeps a screenshot of what was on screen, any pop-up text and its last 40 log lines. Before, the reason was lost when the server went to sleep. These are deleted automatically after 14 days.

## Replies give a view, not a verdict (new — 10 Dec)
- Project replies, warm-up comments and autopilot comments now **hold opinions loosely**. Predictions are hopes ("if I had to guess"), rumours are "if…", advice is "I'd probably…", and words like "always", "best", "guaranteed" and made-up numbers are out. The softening is one or two words, so replies do not get longer.
- When a post asks for opinions or a choice, the reply takes one.
- "Them" and "it" must clearly mean what the reply means (a test reply had "rooting for them" pointing at the rival team).
- Brand replies never state the company's odds, prices or bonuses unless the knowledge sources or the thread say them, and never give betting tips as sure things.
- The final pick prefers the version that owns its view. The comment test page (localhost:4700) now runs exactly the live writer and picker.
- Drafts are stamped "prompt v5" from now on; the old wording is kept so it can be switched back.

## 18+ posts in gambling communities can be commented on (new — 7 Dec)
- Autopilot used to skip every post Reddit marks 18+. In communities whose name says gambling (slots, casino, betting, poker, sportsbook…) 18+ posts are now allowed and fetched; anywhere else they are still skipped. No agent update needed.

## Community check: only private and quarantined are refused; failed joins in one list (new — 7 Dec, agent updated)
- **18+ communities are joined.** r/slots and r/onlinegambling were refused as "adult (NSFW)": Reddit puts its 18+ gate on gambling communities. That rule is gone. Only private and quarantined communities are never joined.
- **Moderators and add-ons are no longer judged** (you check them by hand). They are still read and shown. Visitor numbers never block a join; for autopilot comments a community must still have 1,000–50,000 weekly visitors.
- 9 saved verdicts from the old rules (r/slots, r/onlinegambling, r/football, r/GunnersatGames, r/somerville) were reset to "not checked yet", so those communities are joined and commented in again.
- **A Join that does not take is looked at properly.** The agent re-finds the button for up to ~10 s, then reloads the page once to check. If it still did not join, it records what it saw (the button, any pop-up), so the reason shows up.
- **Failed joins are shown in Accounts → Activity, on the session that tried them** (moved there from the Accounts page, 7 Dec): a red "join failed" badge, one line per community with the reason in plain words, greyed "(joined since)" once a later session gets it, a "Joins" filter (sessions with a failed join / still not joined) and a count in the summary line.

## Autopilot comments actually get written (new — 7 Dec)
- Most comment slots used to end with "nothing": the search only had 30 seconds and opened one thread at a time, so it read 2–4 threads, and it wanted at least 2 good drafts. Now it opens 3 threads at a time, writes for 2 at a time, posts if 1 good thread is found (every check still applies), and may run up to 120 seconds (was 60). Test runs on Wasim 9, Wasim.2 and Wasim 7 each produced a comment in 30–43 s.
- A slot that finds nothing, or fails, gets **one more try 1–3 hours later**, the same day. Activity shows it as a second comment slot.
- Costs more Crawlzo reads per slot (up to 15, was 2–4).

## Checks close the profile, joins ignore the commenting rules, one target per join session (new — agent updated 7 Dec)
- **A check stop closes the profile.** When the agent hits a lock, a "prove you are human" check or a sign-out, it stops, flags the account and now closes that AdsPower profile, so it can be opened from AdsPower on your own computer (team account) to fix it. An open check no longer keeps the server awake; it sleeps 5 minutes after its last task as usual.
- **The commenting rules never block a join.** Too many moderators, mod add-ons or visitor numbers outside the range no longer stop a join; only private, quarantined and (until the section above) NSFW communities are refused. Communities that fail those rules are still left out of autopilot comments. (r/GunnersatGames was being skipped for its 8 moderators and add-ons.)
- **Each join session of a day joins something different.** The day is planned in one go, so two or three join sessions all got the same community and the later ones found it already joined. Each now gets its own.

## Account comments can be edited, and AdsPower follows (new — agent updated 6 Dec)
- **Accounts → a card → Show comment → Edit comment** (owner only): change the text and Save. It is saved in Engage (encrypted, as before) and the server copies it into the AdsPower profile's remark, so both say the same. The card shows "Updating AdsPower…" until it is done, or why AdsPower refused. Accounts with no comment get **Add comment**. Every edit is in the activity log.
- Only Engage → AdsPower: a remark changed by hand in AdsPower is not copied back.

## Profile visits off, profiles close after each job, locked accounts caught (new — agent updated 6 Dec)
- **The agent no longer opens an account's own profile to read its karma** (turned off 6 Dec 2026). It used to end a session every few days with a 2–4 second visit to the profile and a jump back home, sometimes on old.reddit; the numbers it read were wrong. Karma now only comes from what someone types in (Autopilot tab → Comment holds). The account dashboard says so, and its "Update data" button is gone.
- **Profile windows open full size.** The agent maximises each profile's window when a job starts (the same as clicking the maximise button). Before, every profile ran in the same small window. The agent's log notes the window against the profile's screen size, so a mismatch shows.
- **A locked account is caught.** Reddit's red banner "we've locked your account after detecting some unusual activity… reset your password" now stops the job like a human check: the profile is closed (since 7 Dec), the account is flagged ("Reddit locked this account") and nothing runs from it until someone resets the password and presses **I've solved it**. Before, the warm-up carried on under the banner.
- **Each AdsPower profile closes when its job is done.** Before, every profile the agent had used stayed open until the server slept, up to ten at once, each keeping a logged-in Reddit tab alive. Since 7 Dec this includes profiles stopped by a check.

## New brief and knowledge prompts (new)
- **Reddit → Settings → Copy AI prompt** and **Reddit → Knowledge → Bulk import → Copy AI prompt** now copy the new prompts, word for word. Settings fills in the company you type; Knowledge fills in the project's saved details. Anything not known stays as `[INSERT …]`.
- The previous prompts are kept unchanged in `apps/web/src/modules/reddit/import-prompts-v1.ts`, to go back to if needed.

## Knowledge sources can be edited (new)
- **Reddit → Knowledge**: click a source's title, or its pencil button, to open it in the same form as Add source and save changes. Before, a source could only be added or deleted.
- Deleting a source now asks first. Analyses already made keep what they saw; the next analysis reads the edited source.

## Brand replies match the thread's length (new)
- A reply that names the client is now sized like the other comments in the thread, the same as any reply. It used to be stretched to at least 45 words in threads of short comments.

## Signed-out accounts are caught (new — agent updated 6 Dec)
- **The agent now stops when an account is signed out of Reddit**, lands on Reddit's login page, or Reddit says it noticed automated or unusual activity ("verify it's you", "log in to continue", a locked account). Before, a warm-up session ran signed out and still counted as done.
- It is treated like a "prove you are human" check: the job stops, the browser stays open, and nothing runs from that account until someone signs it in and presses **I've solved it** on the account page.
- **You see it** as a red line at the top of Activity, on the account's card ("Signed out of Reddit — automation stopped…"), and as the banner on the account and its warm-up pages.

## Comment holds after a removal by mods (new)
- **Activity → a posted comment → Details → Removed by mods…**: choose why (not enough comment karma, account too new, or other) and the number the subreddit asked for. The account stops commenting there; it still browses and upvotes it.
- **Choose which other accounts stop too**: the form lists every account (those commenting there first). Ticked ones are held; unticked ones are marked as already having enough and keep commenting. The rule also holds accounts added later until their karma is entered, and shows as a 🔒 badge on the community in each account's list.
- **Has enough** on an account's hold lifts it without typing a number.
- **After 3 comments posted in other subreddits** the hold asks for a check: a "karma check due" badge on the account card and a line at the top of Activity, both linking to the account's Autopilot tab.
- **The Autopilot tab → Comment holds**: type in the account's comment karma, read off its profile in AdsPower. Enough → the hold lifts; still short → it waits for another 3 comments. One number covers every subreddit's rule. "Other" holds get **Allow again** / **Not yet**.
- Covers every comment path: autopilot comments, "Look for a comment", and project replies (queuing one from a held account is refused with the reason).
- **Engage never reads the profile for this** — the karma is only what someone typed in. The 3 and the list of rules (with Remove) are on Settings → Autopilot.

## Comments on or off for one account (new)
- **Warm-up → Autopilot tab → Comments on/off**: stop autopilot comments for one account while its browsing and joining carry on. Turning it off cancels that account's comments still planned for today, and "Run a comment now" is hidden while it is off.
- The switch on Settings → Autopilot still turns comments off for every account; the tab says so when it is off.

## Activity loads faster (new)
- **Accounts → Activity opens in about 2–3 seconds** instead of 12–18. It shows the **last 7 days** by default; 30 days and "Load older" are still there.
- Opening Activity again shows the last list at once while it updates in the background.

## Community packs (new)
- **Accounts → Community packs**: add a named set of subreddits, with search keywords, to many accounts at once. Each account gets 3 of a subreddit's keywords at random and its own join order.
- **Rows show what the accounts already have**: ticked if on their lists, with comment setting, and on/comments/joined counts. Untick a row to leave it out; untick Comments to turn comments off there.
- **Priority subreddits**: one list for every account, set with the star or by pasting. An account joins its unjoined priority subreddits before anything else on its list.
- Packs and the priority list live in the database, not the code.

## Joining and list size
- **Joining sessions a day** is now a range per stage in Settings → Autopilot (replaces the on/off switch and the 45% chance). Defaults: Lurker 0–1, First words 1, Regular 1–2.
- **A warm-up list holds 100 subreddits**, up from 40.

## Autopilot comments (fixed)
- **Comments can find threads again.** Reddit started refusing its community feeds to logged-out readers on 20 Nov, so every autopilot comment found nothing. When the feed is refused, the tool now reads each community's newest text posts through Crawlzo.
- **Enough threads to choose from.** The first fix searched each community for one keyword, which found only a handful of mostly old posts, so every run still ended "nothing to post". It now reads all the recent posts.
- **Accounts with only one or two communities can comment.** A run still takes threads from different communities first; if that gives too few, it takes more from the same community.
- **Every comment shows in Activity**: planned, running, posted, failed, missed, cancelled, or "nothing to post" with the reason. Before, only posted ones appeared.
- **A red notice at the top of Activity** when anything failed in the last 24 hours, with a button to show them.
- **Run a comment now** on an account's Autopilot tab, to test or retry without waiting for the next planned one.

## Project fetching (fixed)
- **Fetching posts for a project works again.** Reddit stopped answering its feeds on 20 Nov, so fetches came back empty. Both modes now go through Crawlzo.
- **New** gets the newest text posts in each community from the last week, with no keywords needed. **Search** gets the newest posts matching the project's keywords.
- **Scores and comment counts are now real**; before they showed as 0.
- Each community fetched is one paid Crawlzo call.

## Proxies (new)
- **Accounts → Proxies lists every proxy we pay for**: its port, where it comes out (flag, city, network), its IP, and which account uses it.
- **Used is detected, not marked**: a port is used when an account is on it, or (after the agent update) any AdsPower profile. A note covers anything used elsewhere.
- **Copy** gives the proxy line as HTTPS, HTTP or SOCKS5. The same port gives the same IP in all three.
- **Disposed** ports are never offered again. Deleting an account now asks whether to free its IP or mark it disposed.
- **Each account shows its IP**: flag and IP on its card; flag, city, IP and network on its page, with **Update IP data**. Checks run from the web server, never the posting server, and repeat once a day. A changed IP is flagged.
- **New accounts pick a free proxy from the list**, or paste one; a pasted one that is not listed is added. Disposed proxies are refused.

## Finding communities (new)
- **Warm-up → Communities → Find communities**: the AI writes a persona for the account (living where its IP is), you approve it, then it suggests communities that fit the whole person, not only the niche.
- Each suggestion links to Reddit, comes with up to 3 search keywords, and starts with **comments off**. Tick **Allow comments** where you want them.
- **Before joining, the account checks each community on its own visit.** Private, quarantined and adult communities are never joined. A community where comments are allowed must also have 1,000–50,000 weekly visitors, fewer than 3 moderators and no add-ons. A big community joined only to browse is marked "not for comments" and never commented in. **This check needs the agent update.**

## Also in this release
- **The Asset library is gone**, along with the Client interview. Reddit never read from it; client knowledge lives under Reddit → Knowledge.
- **Warming accounts now become active by themselves.** A Reddit account turns active after 21 days in Engage, including 10 separate days of real warm-up. Dry runs do not count, and several sessions in one day count once.
  - Each warming account's card shows its progress, such as "Day 14 of 21 · 6 of 10 warm-up days".
  - The "Post from…" list marks these accounts "warming up". They can still be chosen.
  - New Reddit accounts always start as warming, and a warming account cannot be set to active by hand.
  - Accounts already active stay active. Flagged and banned accounts are left alone.
- **HTTPS proxies stay HTTPS.** Pasting a proxy that starts with `https://` used to create the profile as `http`. Testing a proxy this way also needs `UPDATE.bat` on the server.
- **The comment trial page's thread links now open correctly.**


## Warm-up autopilot (new, step 1 of 3)
- **Switch an account on and it warms itself up every day.** No more queueing sessions by hand.
- Each day it **plans the account's sessions at irregular times inside its waking hours** (08:00–23:30 by default) **in the account's own time zone**, at least 75 minutes apart, and **takes about one day in seven off**.
- Accounts **climb stages by calendar day**: Settle (days 1–3, 1–2 sessions, no joining), Lurker (days 4–7), First words (days 8–14), Regular (day 15+). Joining the communities tagged Follow starts at Lurker.
- **Every number is adjustable** on the new **Autopilot** settings page (owner and admin): the stages, sessions per day, waking hours, days off, the default time zone (New York).
- **No run of short sessions.** Short sessions are natural, but after 2 short ones in a row (under 3 minutes) the next is re-rolled until it is longer. Both numbers are on the settings page; 0 turns it off. Each planned session shows its expected length.
- The account's **Warm-up → Autopilot** tab has the on/off switch, its stage and day, its time zone, **today's plan with each session's status**, and **Re-plan today**. Turning it off cancels the sessions that have not started.
- The server **wakes itself a few minutes before each planned session** and sleeps between them.
- Sessions planned for later **never block** a session you start by hand or an approved comment, and **Cancel** leaves them alone.
- **Comments on autopilot** (step 2) — one On/Off switch on the settings page. **On:** at each planned time the autopilot **finds 5 threads in joined Comment communities (different ones first, more from the same one when there are too few), writes comments for each, and an AI picks the single best one — most relevant to its thread, most human, least risky — and posts it by itself, no approval.** **Off:** it plans no comments.
  - Tried and approved on a test page first. Takes about 40–55 seconds; reads threads one at a time (never several at once), and the AI works on one thread at a time while the next is being read.
  - The picker avoids comments that claim an experience, job, family or expertise the account has not been given.
  - The other four threads are recorded as looked at, so no later search reads them again.
  - **"Look for a comment" on the Comment karma tab is unchanged** — one thread, you approve it.
  - Comments a day is set per stage (default: none before day 8, then up to 1 a day, then 1–2 from day 15). **Never before day 8**, whatever a stage says.
  - **Never in a thread where another of our accounts already is.**
  - **Project work comes first:** when a project reply is queued for an account, its autopilot comments still waiting that day are cancelled. Project replies themselves are never touched or held up, and comments you scan and approve yourself work exactly as before.
  - Each comment shows on the account's plan: planned, looking for a thread, posting, nothing worth a comment, not posted (and why), or cancelled.
- **Pausing on trouble and the overview of all accounts** come in step 3.
- The agent now reads up to 200 waiting jobs (was 50), so with many accounts on autopilot a session that is due is never missed. **This part needs `UPDATE.bat` on the server.**
- On a local dev server the day is planned with **Autopilot → Plan now**; the live site will plan by itself.

## Account activity — one history for everything (new)
- **Accounts → Activity** lists everything the tool did with every account: browsing sessions, joins, warm-up comments, project comments and Shopify replies. Each account's **Dashboard** shows the same list for that account.
- Filter by account, type (warm-up comments and project comments apart or together), who started it (autopilot, by hand, a project), status, project, and dates; "Show upcoming" adds autopilot's planned sessions. Last 30 days, with "Load older".
- Each row: when, how long, where, the status and why, steps and upvotes, and links — **Comment ↗** to the posted comment when it was captured, **Thread ↗** otherwise. Details show the steps, the comment text, and for project replies the original post and the analysis behind it.
- The scattered history is gone: Browsing loop no longer lists past sessions, and Comment karma's Scans shows only comments waiting for review or on their way.

## Smaller improvements (new)
- The Autopilot tab shows **your own local time** beside the account's (e.g. "10:23 (16:23 GMT+2)"), keeps sessions and comments in one list in time order, and counts down to the **next plan** ("Next plan in 2 h 36 min").
- Pages no longer show "Invalid or expired token" after the computer has slept — they quietly fetch a fresh login.
- The cloud server waits a few minutes after waking before starting a session (the first session after a wake used to crawl), and no longer opens a browser tab on every wake.

## Warm-up page tidied
- **Package designer** is replaced by **Autopilot**. **Post karma** is removed.

## New accounts find comments out of the box
- An account that never saved comment settings now **starts with Wasim.2's settings**: rising, hot and new feeds; threads up to 24 hours old with up to 200 comments; top comment up to 500; upvote ratio from 0.5; up to 4 comments per community a day; 8 threads per scan; and the four testing switches on. Accounts that already saved settings keep theirs.
