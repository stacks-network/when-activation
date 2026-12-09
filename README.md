# when-activation

Countdown pages for Stacks epoch activations (hard forks). Each page reads the
current Bitcoin block height and estimates when the activation height will be
reached from recent Bitcoin block times. Published at
[stacks-network.github.io/when-activation](https://stacks-network.github.io/when-activation/).

## Pages

| Page | What it does |
| --- | --- |
| [Epoch countdowns](https://stacks-network.github.io/when-activation/epochs/) | Lists the countdown pages for epoch 4.0 and later, newest first: [4.1](https://stacks-network.github.io/when-activation/4.1/), [4.0](https://stacks-network.github.io/when-activation/4.0/). |
| [When Block?](https://stacks-network.github.io/when-activation/when-block/) | Estimates when any Bitcoin block height will arrive. Enter the height in the form, or pass it as `?block=<height>`. |
| [block.html](https://stacks-network.github.io/when-activation/block.html?height=979500) | The same estimate without the form. The height is required, as `?height=<height>`. |
| [When Rewards?](https://stacks-network.github.io/when-activation/) | The site root. Shows the current PoX reward cycle, the block where the next cycle starts, the block by which stackers must lock, and the hours left assuming 11-minute blocks. |

## Earlier epochs

These pages are hand-written, finished, and not generated from the layout:
[3.4](https://stacks-network.github.io/when-activation/3.4/),
[3.3](https://stacks-network.github.io/when-activation/3.3/),
[3.2](https://stacks-network.github.io/when-activation/3.2/),
[3.1](https://stacks-network.github.io/when-activation/3.1/),
[3.0](https://stacks-network.github.io/when-activation/3.0/),
[2.5](https://stacks-network.github.io/when-activation/2.5/),
[2.4](https://stacks-network.github.io/when-activation/2.4/),
[2.3](https://stacks-network.github.io/when-activation/2.3/),
[2.2](https://stacks-network.github.io/when-activation/2.2/),
[2.1](https://stacks-network.github.io/when-activation/2.1/),
[2.0 stop](https://stacks-network.github.io/when-activation/2.0-stop/) (the 2.05 start, Bitcoin block 713,000).

## Adding an epoch

Add one file, `_epochs/<name>.md`, containing only front matter. This is
`_epochs/4.1.md`:

```yaml
---
layout: epoch
epoch: "4.1"
height: 979500      # BITCOIN_MAINNET_STACKS_41_BURN_HEIGHT in stacks-core
sip_number: "046"
sip_url: https://github.com/stacksgov/sips/blob/main/sips/sip-046/sip-046-epoch-41.md
---
```

- The file name becomes the URL: `_epochs/4.2.md` is served at `/4.2/`.
- `height` is the Bitcoin block at which the epoch activates: the
  `BITCOIN_MAINNET_STACKS_<NN>_BURN_HEIGHT` constant in stacks-core's
  [stackslib/src/core/mod.rs](https://github.com/stacks-network/stacks-core/blob/master/stackslib/src/core/mod.rs),
  set per the epoch's SIP.
- Keep `epoch` and `sip_number` quoted, so `4.10` and `046` stay as written.

Nothing else needs editing. The previous epoch shown on the page, and the
`/epochs/` list, are worked out from the heights of the files in `_epochs/`.
The build fails if a required field is missing.

## Local preview

Requires Docker. From the repo root:

```sh
docker run --rm -it -p 4000:4000 \
  -v "$PWD":/site -v when-activation-bundle:/usr/local/bundle -w /site \
  ruby:3.3 sh -c 'bundle install && bundle exec jekyll serve --host 0.0.0.0'
```

Then open <http://localhost:4000/>. Replace `jekyll serve --host 0.0.0.0` with
`jekyll build` to only write `_site/`. The `Gemfile` installs the
`github-pages` gem, which pins the Jekyll version GitHub Pages builds with.

## Deployment

GitHub Pages builds the `main` branch at `/` with Jekyll, so a merge to `main`
is a deploy.
