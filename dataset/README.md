# Sample article dataset

Paired examples used for manual spot-checking of the classifier. Each pair is a
genuine article and a fabricated rewrite of the same story, so the two differ in
truthfulness while holding topic, length and register roughly constant.

## Layout

```
dataset/
├── fake/    192 files — <category><nn>.fake.txt
└── legit/   192 files — <category><nn>.legit.txt
```

Files sharing a stem are a pair. `biz09.fake.txt` is the fabricated
counterpart of `biz09.legit.txt`.

## Categories

| Prefix   | Topic         | Pairs |
|----------|---------------|-------|
| `biz`    | Business      | 32    |
| `edu`    | Education     | 32    |
| `entmt`  | Entertainment | 32    |
| `polit`  | Politics      | 32    |
| `sports` | Sports        | 32    |
| `tech`   | Technology    | 32    |

## How the fabrications were made

Legitimate articles were sourced from public news reporting. Each fake variant
alters verifiable specifics — figures, outcomes, attributions — while keeping
the surrounding prose intact. For example, in the `biz09` pair a £129m fine
becomes £0.00 and "overstated profits" becomes "understated stated profits".

## Relationship to the application

These files are **reference material, not application code**. The web UI reads
its twenty demo articles from
[`frontend/src/data/samplenews.js`](../frontend/src/data/samplenews.js); nothing
in the running app imports this directory. They previously lived under
`frontend/src/`, where the bundler treated them as source.

## Provenance and reuse

The legitimate texts are excerpts of third-party news reporting, retained here
for research and evaluation. They are **not** covered by this repository's
GPL-3.0 licence, and copyright remains with the original publishers. Check the
rights for your own jurisdiction and use case before redistributing them.

The fabricated variants were written for this project and carry no factual
authority. They are deliberately false and must never be presented as news.
