Case file 03 · Research · Part 3 of 3

# I used to draw every box by hand. Now I review a draft.

The third part of my research on web page structure is a tool. You give it a web address, it finds the elements on the page and suggests what each one is, and you decide. This is how it works, how to use it, and how an AI agent showed me where it was wrong.

### Index card

- **Role:** Researcher & designer

- **Built with:** Claude, as a peer developer

- **Tested on:** 5 pages I reviewed, then new pages for every change

- **Status:** Open source, in active development

- **Code:** GitHub repository

- **Methods:**

Design tooling
AI agents
Blind labeling

- **Read:** ~12 min · 10 entries

Fig. 01 The tool with 123 suggestions waiting for review on USA.gov. Dashed means nobody has checked it yet.

## Entry 01: Context

In Part 1 of this research I described a method to classify every element of a web page, and how to turn long pages into small templates that can be compared. The method worked. The labor behind it didn't scale: the second study took months, because a colleague and I drew and labeled every box on 30 pages by hand.

I ended that article saying I had built a tool that covered the easier part of the process, and that I still needed something that understood the method. This is the follow-up. The tool now drafts the labels, and I review them.

Getting there meant answering two questions:

Q1 How much of a page can be labeled before a person touches it?

Q2 How do I know when those labels are wrong?

The first one is about building. The second one turned out to be the interesting part, and it's where an AI agent comes in.

> Margin note, New here?:
You don't need Parts 1 and 2 to follow this one. Entry 02 is the recap. Read Part 1 →

## Entry 02 · Recap: One box, four labels

Most tools for labeling images give each box one name. That breaks quickly on a web page. A blue rectangle that says “Find benefits” looks like text, works as a button and belongs to a banner. All three are true, and each one answers a different design question.

So every element gets four labels:

### The four questions
Form × Function × Component + Section

- **Form:** What does it look like? Text, an image, an icon or an empty space to fill in.

- **Function:** What does it do? A heading, a link, a button, a text input and so on.

- **Component:** What is it part of? A menu, a card, a carousel, a banner, or nothing in particular (Blank).

- **Section:** Where on the page is it? Header, footer, a column or a side panel.

Interactive figure: the top of the USA.gov homepage with a clickable box on every element. For example, “Find benefits” is Typo, Button, Banner, Column 0. It needs JavaScript.

Fig. 2 The top of USA.gov, with the labels I approved. Every figure on this page uses the same capture and real data from the tool.

## Entry 03 · The tool: From a web address to a labeled page

The original tool started from a screenshot. You drew each box, then picked its labels, so one box took at least five actions. But a web page isn't only a picture. The browser already knows where every element is, so why was I drawing boxes over something the computer could measure?

The new version starts from the address instead:

### What happens to a page
4 steps

- **Capture:** A real browser opens the page and saves one full screenshot, plus the exact position of every visible element.

- **Find the elements:** The code behind a page is full of wrappers and duplicates. The tool cleans them up until there's one box per element.

- **Suggest the labels:** Clues in the code become labels. A heading tag is a Heading. A search form is a Search bar.

- **Find the sections:** The boxes are read as rows and columns, following the template rules from Part 1.

> Margin note, House rule:
A suggestion never replaces a label a person gave. Every label remembers where it came from: a person, the page's code or a rule.

Interactive figure: USA.gov goes from a screenshot to 111 element boxes, then to labels, then to 12 template sections. It needs JavaScript.

Fig. 3 The upper half of the page. The counts are for the whole page.

None of these steps uses AI. They are rules, written down in one readable file, so the same page always gives the same result and you can open the file and see why a label was suggested.

## Entry 04 · The tool: You review, it drafts

Suggestions arrive with dashed outlines, which means “nobody checked this yet”. Each label also shows how sure the tool is. Reviewing is three keys: accept, reject, or go to the next one.

The order matters more than the keys. The tool shows you the suggestion it's least sure about first , so the doubtful ones get your attention while it's fresh, and the obvious ones go quickly at the end.

Try it on ten real suggestions, and compare your answers with mine:

> Margin note, In the tool:
To fix a label you press two keys: one for the question, one for the answer. n then u is Function, Button. They come from the label file, so if you change the labels, the shortcuts follow.

Interactive figure: review ten of the tool's suggestions on USA.gov by accepting, fixing or rejecting each one, then compare your answers with mine. It needs JavaScript.

Fig. 4 Use the buttons, or click the panel and use the keys. Ten suggestions from the top of USA.gov, chosen for their variety.

## Entry 05 · The agent: A second pair of eyes

Now the second question. To know if the suggestions are any good, I need the right answers to compare them with, and the only way I had to get those was labeling pages by hand. That's the exact work I was trying to avoid.

I built this version of the tool with Claude, working as peer developers: I bring the method and make the decisions, and Claude writes the code, tests it and argues back when something doesn't hold. So I asked for one more thing: a separate agent whose only job is labeling pages, without seeing what the tool said.

### Blind labeler
noun · AI agent DEF. 01
An AI agent that labels a page from its screenshot alone. It works in its own folder, which has no page code and no suggestions in it, so it can't copy the tool's answers.

See also: a second reader in a research study, who codes the same interview without seeing the first reader's notes.

It works because the two make different mistakes. The tool reads code and can't see. The agent sees and never reads the code. When they agree, they got there by different routes. When they disagree, I know exactly where to look.

### Writing its instructions

The agent is a text file. Most of the work was writing down decisions I used to make without noticing. A few lines from it:

### From the agent's brief
page-labeler.md

- **What gets a box:** “One box per element a person would point at.”

- **Pictures:** “A picture and its caption or title are two boxes, even when one link covers both.”

- **Judgment:** “Judge by what a visitor can see, not by guessing the HTML.”

- **Doubt:** “Add a short note only when you hesitated, saying between what.”

The process is close to how you'd brief a new person on the team. It looks at the whole page once, goes through it region by region, writes its labels, then checks its own boxes drawn over the page and fixes what's off.

> Margin note, Checking the blindfold:
Afterwards, we went through everything the agent had opened, to confirm it never looked at the tool's answers.

## Entry 06 · Findings: Where they disagree

Five pages were labeled by both: Amazon, HP, Netflix, the National Park Service and USA.gov. Here is one of them. “Find benefits” is my favorite example. In the code it's a link. On the screen, everyone would call it a button.

Interactive figure: the tool's boxes and the agent's boxes on USA.gov, and the elements where their labels differ. The tool calls “Find benefits” a Link, the agent calls it a Button, and I agreed with the agent. It needs JavaScript.

Fig. 5 The current tool and the blind agent on the same page. “My call” is the label I approved in the review.

I didn't go through hundreds of boxes one at a time. The differences were grouped into questions, so one answer settled every similar case. 64 questions settled 612 decisions , plus 30 spot checks on boxes where both agreed, in case they were both wrong. Each question came with a recommendation, and I could overrule it for the group or for a single box.

Fig. 6 One of the 64 questions: three controls, one decision.

This is how that first round ended:

98%
of the elements were found by the tool. The agent found 90%.
72%
of the tool's boxes were worth keeping. For the agent, 95%.
98%
of the tool's Form labels were right. Form is close to solved.
53%
of its Component labels were right. This is the hard one.

So the tool finds nearly everything, but it draws too much and it struggles to say what an element belongs to. The agent misses more, and understands more. They're good at opposite things.

> Margin note, Read with care:
I saw a recommendation for most questions, and they usually sided with the agent. I overruled 39 of 612. So treat the agent's numbers as its best case. And both labelers were built with the same AI, so they could share a mistake that neither one shows.

## Entry 07 · Results: What the disagreements fixed

This is why I like working this way. The comparison didn't only give a score, it gave a to-do list. The biggest item was duplicates: the tool drew a box for a button and another for the text inside it. The rule became one box per element, the way a person would point at it.

Interactive figure: the tool drew 145 boxes on USA.gov before the fix and 111 after it. My reviewed version has 109. It needs JavaScript.

Fig. 7 The same page with the tool before and after the fix.

Then came template sections, and links in headers and footers, which now count as part of the menu. It's easy to fool yourself at this stage: if you fix the rules by looking at five pages, those five pages will look great. So every change was also tested on pages nobody had looked at before , labeled by the blind agent.

Scores on new pages

What got better Before After New pages

Boxes worth keeping 82% 90% 1

Right component 49% 60% 3

Right template section new 83% 6

On the pages I used to write the rules, those numbers go up to 92%, 71% and 98%. I'm showing the lower ones because they're closer to what you'll get on your own pages.

> Margin note, Small sample:
These are a few pages, and the reference is the agent, not me. The section scores went from 69% on one site to 95% on another.

## Entry 08 · How to: Use it yourself

The tool is open source and runs on your computer. Your captures stay there. You'll need a terminal for the setup, and after that it's a normal web app.

First, install Git , uv (it takes care of Python) and Node.js 20.19 or newer. Then, once:

```
# get the tool
git clone https://github.com/brunomartignago/web_anatomy_annotation_tool.git
cd web_anatomy_annotation_tool

# build the web app
cd frontend
npx pnpm install
npx pnpm build

# install the rest, and the browser it captures with
cd ../backend
uv sync
uv run playwright install chromium
```

And for every new project:

```
# capture one or more pages
uv run annotool capture https://www.usa.gov https://www.nps.gov --project demo

# open them in your browser
uv run annotool serve --project demo
```

### In the app
4 steps per page

- **1 · Suggest:** Press the Suggest button. The dashed boxes appear.

- **2 · Review:** Tab goes to the least sure suggestion. Enter accepts it, Backspace rejects it. Numbers 1 to 9 apply common combinations at once.

- **3 · Add what's missing:** Press D and draw. New boxes take the section they're in.

- **4 · Keep going:** ] opens the next page. Everything saves by itself, and ? shows all the shortcuts.

### With the agent, if you use Claude Code

The agent comes with the tool. This part does send the screenshot to Claude, so leave out anything confidential. Prepare a blind copy of a page, then open the project in Claude Code and ask for it by name:

```
uv run annotool agent prepare demo www_usa_gov --to agent-blind

# then, in Claude Code
Use the page-labeler agent on data/projects/agent-blind/pages/www_usa_gov

# compare both and get your own list of questions
uv run annotool review build demo
```

> Margin note, Some sites say no:
Many sites block automated browsers. The tool doesn't try to get around that. It marks the page as blocked, and you can open it yourself in assisted mode and capture it from there.

## Entry 09 · In practice: In your day-to-day design work

You don't need to be doing research to get something out of this. These are some ways I'd use it in a product team:

### Where it fits
5 uses

- **Benchmarks:** Capture the same page from five competitors. Instead of a board of screenshots and opinions, compare what each page is made of and where it puts it.

- **Audits of your own pages:** Count what's competing for attention on one page: how many headings, links and buttons, and in which sections.

- **Before and after a redesign:** Capture both versions. Did the page get simpler, or did the same number of elements move around?

- **Design critiques:** The four questions work without the tool. “What does it look like, what does it do, what is it part of?” gives a critique a shared starting point.

- **Working with AI:** Each page becomes a structured file. Give it to an AI assistant and it can reason about the layout from data, not from a guess about a picture.

One honest limit: today the result is one data file per page (JSON). Spreadsheet export and automatic templates aren't there yet, so for now comparing pages takes a script or an AI assistant.

> Margin note, Start small:
Pick one page type and three sites. That's enough to see a pattern, and small enough to finish.

## Entry 10: What's next

This is a checkpoint, not a finished product. The tool is useful today, and it's still wrong in ways I can name. Component is the clearest one: in the body of a page, it mixes up cards, banners and lists, because the code rarely says which is which.

That's also where the agent is strongest, so the next steps are about letting each one do what it's good at : exports for spreadsheets, the summarized templates from Part 1 made automatically, and suggestions that learn from what you've already reviewed.

What I take from this chapter is less about the tool and more about how we got here. AI didn't replace the judgment in this research. It made me write that judgment down, and then it showed me every place where I hadn't.

Agreement was never the point. The disagreements told me what to fix.

If you try it, tell me what it got wrong. The code, the label file and the agent's full instructions are on GitHub , and suggestions for new labels are welcome even if you don't write code.

Thank you for reading

← Back to Part 1: Visual patterns in web page generation

Next case file · 04 DDS v3 Make Kit

→

> Margin note, Thanks:
Leonardo Souza, who labeled study 2 with me by hand, and Annamarie Huttunen, my research partner on Part 2.

---

## Confirmed facts and publishing rules

- **Numbers** come from `docs/EVAL.md` in the tool's repository. The first-round scores (98/90, 72/95, 98, 53) are for the tool as it was during the review.
- **Always say** that the agent's scores are its best case, that the samples are small, and that both labelers were built with the same AI.
- **Figures** use one capture of USA.gov. Don't add screenshots of commercial sites.
- **Not built yet:** spreadsheet export, automatic summarized templates, suggestions that learn from reviews.
- **Credits:** Leonardo Souza (study 2), Annamarie Huttunen (Part 2).
