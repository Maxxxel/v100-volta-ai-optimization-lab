# Ampere lab · Muse Glimmer 1.5 and Qwen4

21 Dec 2026 · Independent laptop track · **In progress**

One RTX 3080 Laptop (SM86, 16 GiB, Windows WDDM), Ryzen 9 5900HX (8 cores), 32 GiB DDR4-3200, two 1 TB SK hynix NVMe drives. Driver 621.47 reports CUDA 13.5. Desktop applications share memory. Stock power control. These observations stay outside the V100 ranking.

## Same-budget results on this laptop

Every row covers the same 300 unique tasks, BFCL parallel_multiple at 512 tokens and MMLU Global Facts at 768. Each category contributes half to the mean. Hits per GPU kJ uses all requests, including misses. Time and board energy exclude model loading. Both the mean and efficiency are local summaries of two categories. Only complete protocols appear here.

| Model | BFCL | Facts | Mean | Hits | s | GPU Wh | tok/J | Hits/kJ | Peak MiB | Errors | Limit |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Qwen4 96K | 175/200 | 63/100 | 75.25% | 238 | 514.2 | 14.675 | 1.104 | 4.505 | 16074 | 0 | 4 |
| Glimmer IQ3_S 8K | 168/200 | 66/100 | 75.00% | 234 | 1340.42 | 42.259 | 0.525 | 1.538 | 14943 | 0 | 1 |

Paired comparisons show candidate-only passes, Qwen4-only passes and the two-sided exact McNemar p-value. Multiple comparisons are exploratory.

| Candidate | BFCL | Global Facts |
|---|---|---|
| Glimmer IQ3_S 8K | 8 / 15 / 0.21 | 18 / 15 / 0.7283 |

## Established benchmarks

The same seeded, greedy, low-effort OpenAI-compatible streaming client runs on each model. Only complete categories from established datasets enter this table. These are local results with a specified budget. No model-card result is attributed to a quantized file.

| Profile | BFCL v4 parallel_multiple | MMLU Global Facts | Mean of two categories |
|---|---:|---:|---:|
| Glimmer-budget-b | – | 66/100 | – |
| Glimmer-official-a | 168/200 | 51/100 | 67.5% |
| Qwen4-budget-b | – | 63/100 | – |
| Qwen4-official-a | 175/200 | 46/100 | 66.75% |

Each complete category is weighted equally in the local mean. This is neither an official aggregate nor a full BFCL or MMLU score. Partial runs and internal tests are excluded.

| Run | Calls | s | TTFT / visible ms | Input / decode t/s | Tokens / reasoning | J per task | tok/J | Peak RAM / VRAM MiB | Draft | Limit / errors |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Glimmer-budget-b global_facts (768) | 100 | 376.05 | 390 / 3262 | 283.9 / 49.5 | 17095 / 16003 | 426.76 | 0.401 | 29253 / 14933 | 12934/60915 | 1 / 0 |
| Glimmer-official-a bfcl (512) | 200 | 964.37 | 1742 / 2603 | 618.2 / 100.1 | 62743 / 11806 | 547.29 | 0.573 | 29268 / 14943 | 55341/108282 | 0 / 0 |
| Glimmer-official-a global_facts (192) | 100 | 331.27 | 388 / 2782 | 285.7 / 49.6 | 14906 / 14020 | 376.29 | 0.396 | 28450 / 14943 | 11275/51780 | 28 / 0 |
| Qwen4-budget-b global_facts (768) | 100 | 173.41 | 469 / 1221 | 228.8 / 162.0 | 20259 / 20063 | 178.76 | 1.133 | 20588 / 15783 | 10415/14283 | 4 / 0 |
| Qwen4-official-a bfcl (512) | 200 | 340.79 | 689 / 814 | 811.3 / 190.5 | 38038 / 5296 | 174.76 | 1.088 | 29303 / 16074 | 24179/26915 | 0 / 0 |
| Qwen4-official-a global_facts (192) | 100 | 123.85 | 445 / 882 | 251.7 / 156.8 | 12436 / 12315 | 125.72 | 0.989 | 30871 / 16072 | 6400/8800 | 41 / 0 |

[BFCL v4](https://github.com/ShishirPatil/gorilla/tree/6ea57973c7a6097fd7c5915698c54c17c5b1b6c8/berkeley-function-call-leaderboard/bfcl_eval) uses all 200 non-live parallel_multiple tasks in file order. One user request per task, native functions only, stop at 512 generated tokens. Python AST matching uses the pinned parallel checker with converted OpenAI function names and no tool execution. [MMLU](https://huggingface.co/datasets/cais/mmlu/tree/c30699e8356da336a370243923dbaf21066bb9fe/global_facts) uses all 100 Global Facts test items, zero-shot chat, single uppercase letter after trimming, 192 generated tokens in A. Only the final trimmed letter is scored. Length stops are reported separately, including a correct letter at the exact limit. A large number of length stops makes this a budget test.

Latency columns show medians to first nonempty streamed delta and first visible text or tool fragment. Times sum requests, excluding server startup. Token counts are server totals. Reasoning uses reported counts for Qwen, re-tokenized reasoning text for Glimmer. Remaining tokens may include markup or tools. GPU measurements cover the device, with polling intervals of approximately 80 ms. Single-slot reuse is possible. Concurrent background builds and file transfers may affect throughput.

Glimmer-official-a uses the same IQ3_S, Q4_0 and 15-token draft profile as Glimmer-i3-d15. Qwen4-official-a repeats the local 96K reference. Both run one main model at a time.

Numbers in parentheses are output token limits. The B series repeats Global Facts at 768 tokens. The original BFCL sample is counted only once.

### Matched tasks

Combining the original BFCL 512 result once with Global Facts 768 yields an equal-weight category mean of **75.00% for Glimmer** and **75.25% for Qwen4**. This sensitivity check replaces the shorter Global Facts run. It is a local two-category index.

| Protocol | Both right | Glimmer only | Qwen4 only | Both missed | Exact paired p |
|---|---:|---:|---:|---:|---:|
| BFCL 512 | 160 | 8 | 15 | 17 | 0.21 |
| Global Facts 192 | 33 | 18 | 13 | 36 | 0.4731 |
| Global Facts 768 | 48 | 18 | 15 | 19 | 0.7283 |

Two-sided exact McNemar tests use discordant item pairs. Results are exploratory. Each model saw each item once per budget. The two budgets share the same 100 questions.

## Local task screen

One pass per row. Four exact responses, a native function call and a two-step lookup with a simulated tool. Low reasoning, greedy decoding, 768 tokens per request. A separate 20-row invoice transformation runs twice with a 900-token limit, retaining the server slot. Duration, GPU energy and memory cover only the short suite. GPU Wh uses mean board power sampled every 150 ms. Rates use server token counts divided by accumulated evaluation time.

| Run | Exact | Tool | Chain | Input t/s | Decode t/s | s | GPU Wh | Peak RAM / VRAM MiB | Accepted / proposed | Invoice rows and seconds |
|---|---:|---|---|---:|---:|---:|---:|---|---|---|
| Glimmer-i3-baseline | 4 | True | True | 557.73 | 21.47 | 32.65 | 1.0223 | 28417 / 13246 | – | 20/20 in 25.95, 20/20 in 25.36 |
| Glimmer-i3-d15 | 4 | True | True | 527.57 | 91.47 | 11.91 | 0.3559 | 29519 / 15038 | 509/1170 | 20/20 in 3.86, 20/20 in 3.04 |
| Qwen4-sm86-a | 3 | True | True | 990.74 | 189.7 | 5.54 | 0.1341 | 20975 / 15882 | 199/252 | 20/20 in 2.36, 20/20 in 1.79 |

Qwen4 used Strata MTP plus suffix prediction. The exact-match miss in run A was an extra explanation with the right number. Strata fell back to memory-mapped experts. Glimmer IQ3_S used the AtomicChat edit once. Adding its Q4_0 DFlash-2 assistant cut the first short suite from 32.65 s to 11.91 s. The repetitive invoice output rewards speculation disproportionately.

## Streaming screen

Fresh process per row, one slot. Retrieve item 103 in 140 rows, emit integers 1 through 32 as JSON, repeat the JSON prompt. The last call may reuse the prefix. Three exact checks, seed 42, temperature zero, 120/195/195 token limits. The clock starts immediately before the request. TTFT includes reasoning. Power integration uses NVIDIA board readings every ~80 ms, including baseline consumption. GPU and system RAM peaks include other apps. No CPU energy estimate. Rows are exploratory, including cache-dependent repeats.

The chart shows up to six runs with all three checks correct. Bars show absolute values on a shared scale for the displayed runs. The table includes failures unless filtered.

<div id="ampere-compare"></div>

| Run | Checks | s | First TTFT ms | Input t/s | Decode t/s | GPU J | tok/J | VRAM MiB | RAM MiB | Draft |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| amp86-128 | 3 | 14.27 | 10475 | 124.1 | 70.3 | 966.4 | 0.265 | 16342 | 32168 | – |
| amp86-map-128 | 3 | 2.74 | 1568 | 779.7 | 249.6 | 257.3 | 0.995 | 15996 | 31806 | – |
| dio-32-a | 3 | 4.78 | 2223 | 562.2 | 112.1 | 475.8 | 0.549 | 13988 | 27944 | 231/405 |
| et-d15-b | 3 | 128.05 | 74292 | – | – | 6493.7 | 0.039 | 16364 | 32570 | – |
| et-plain-b | 3 | 12.14 | 1743 | – | – | 1270.8 | 0.203 | 16233 | 29274 | – |
| exl-d15-a | 3 | 7.04 | 4960 | 709.1 | 57.3 | 517.0 | 0.503 | 12790 | 22265 | 239/315 |
| exl-d7-b | 3 | 9.76 | 6392 | 671.3 | 36.4 | 754.0 | 0.345 | 13619 | 20084 | 223/259 |
| exl-plain | 3 | 25.74 | 9821 | 120.1 | 21.8 | 1788.5 | 0.145 | 12081 | 18724 | – |
| i3-b1024 | 3 | 4.66 | 2046 | 589.7 | 111.1 | 469.2 | 0.554 | 15595 | 30152 | 229/420 |
| i3-cp0 | 3 | 4.6 | 1986 | 694.8 | 121.2 | 467.8 | 0.556 | 14116 | 15849 | 232/375 |
| i3-d3 | 3 | 7.81 | 2080 | 576.7 | 47.6 | 836.9 | 0.311 | 15237 | 29462 | 189/207 |
| i3-d7 | 3 | 5.44 | 2123 | 569.0 | 86.0 | 555.9 | 0.468 | 15245 | 29516 | 216/287 |
| i3-embed | 3 | 4.67 | 2093 | 580.5 | 113.5 | 472.0 | 0.553 | 14534 | 17441 | 231/405 |
| i3-f16-old | 3 | 4.86 | 2227 | 559.9 | 108.2 | 480.3 | 0.541 | 15247 | 28785 | 229/420 |
| i3-hybrid-pp | 3 | 4.64 | 1953 | 703.4 | 118.1 | 459.8 | 0.565 | 14368 | 17048 | 231/390 |
| i3-hybrid-vram | 3 | 5.2 | 2218 | 536.7 | 97.7 | 524.0 | 0.496 | 14006 | 20069 | 231/390 |
| i3-no-fa | 3 | 5.22 | 2567 | 487.8 | 107.0 | 513.9 | 0.506 | 15387 | 30650 | 229/420 |
| i3-off | 3 | 14.51 | 2056 | 594.2 | 21.3 | 1611.2 | 0.161 | 13479 | 28245 | – |
| i3-q4 | 3 | 4.44 | 2114 | 576.1 | 127.1 | 446.9 | 0.584 | 15121 | 29369 | 234/360 |
| i3-q8-16 | 3 | 4.73 | 2112 | 570.3 | 110.7 | 465.3 | 0.559 | 15251 | 30525 | 229/420 |
| i3-q8 | 3 | 4.78 | 2117 | 569.9 | 110.0 | 480.0 | 0.542 | 15169 | 29389 | 229/420 |
| i3-ref | 3 | 4.74 | 2117 | 574.1 | 110.9 | 479.5 | 0.542 | 15247 | 29533 | 229/420 |
| i3-ub128 | 3 | 4.85 | 2221 | 547.9 | 111.1 | 491.4 | 0.529 | 15139 | 29496 | 229/420 |
| i3-ub512 | 3 | 4.69 | 2067 | 586.5 | 110.4 | 472.6 | 0.55 | 15505 | 29559 | 229/420 |
| i4-d15-a | 3 | 8.86 | 3098 | 375.3 | 48.4 | 654.9 | 0.388 | 15402 | 16400 | 227/360 |
| i4-fit-a | 3 | 12.31 | 1847 | 666.2 | 24.7 | 1356.9 | 0.187 | 14584 | 15405 | – |
| mix36-a | 3 | 4.72 | 2136 | 570.0 | 111.4 | 480.9 | 0.537 | 12989 | 19462 | 230/375 |
| muse10562-i4 | 0 | 178.88 | 19486 | 64.4 | 3.2 | 20131.9 | 0.025 | 15439 | 30646 | – |
| muse10562-q3-d0 | 3 · thermal stop | 316.47 | 6884 | 158.8 | 0.8 | 36224.9 | 0.007 | 14205 | 29306 | – |
| muse10562-q3-d15 | 3 | 80.29 | 7933 | 165.0 | 3.7 | 8738.3 | 0.03 | 14822 | 28465 | 227/465 |
| p3-h4k | 3 | 5.5 | 2790 | 464.6 | 102.8 | 514.5 | 0.505 | 15180 | 32145 | 229/420 |
| p3-head-only | 3 | 11.75 | 2938 | 492.5 | 29.2 | 821.7 | 0.316 | 15222 | 32287 | 229/420 |
| p3-iq2 | 3 | 5.01 | 2208 | 572.9 | 98.0 | 500.8 | 0.515 | 12385 | 24798 | 229/390 |
| p4-q8draft | 3 | 9.99 | 3062 | 365.9 | 41.5 | 751.3 | 0.346 | 15661 | 29083 | 228/435 |
| p4-qkdraft | 3 | 4.48 | 2134 | 569.4 | 126.4 | 454.0 | 0.575 | 15129 | 28040 | 234/360 |
| poly897-w1 | 3 | 14.37 | 3026 | 414.8 | 23.6 | 1563.1 | 0.164 | 15034 | 31742 | – |
| poly897-w8 | 3 | 13.42 | 2840 | 437.1 | 25.4 | 1465.1 | 0.175 | 15112 | 31743 | 34/51 |
| q3km-d0 | 3 | 13.32 | 2137 | 587.6 | 23.8 | 1473.4 | 0.177 | 13271 | 17592 | – |
| q3km-d15 | 3 | 4.21 | 2196 | 573.4 | 142.3 | 423.4 | 0.616 | 15044 | 15379 | 234/360 |
| Qwen4-official-a | 3 | 2.77 | 988 | 1445.0 | 195.8 | 237.3 | 1.239 | 16060 | 20302 | 184/209 |
| reason-high | 0 | 9.73 | 2159 | 564.5 | 69.7 | 1050.3 | 0.486 | 13991 | 19454 | 418/1187 |
| reason-medium | 0 | 10.03 | 2157 | 567.1 | 67.2 | 1076.9 | 0.474 | 13987 | 19327 | 415/1356 |
| reason-xhigh | 0 | 9.0 | 2162 | 567.4 | 77.5 | 968.7 | 0.526 | 13987 | 19519 | 427/1089 |
| sgl-i3-b | 3 | 41.09 | 21097 | – | – | 3251.3 | 0.08 | 15084 | 18489 | – |
| strata10460-d0-b | 3 | 15.87 | 2707 | 419.1 | 20.4 | 1749.7 | 0.149 | 13218 | 16831 | – |
| turbo-blas | 3 | 6.83 | 4148 | 288.5 | 125.4 | 699.2 | 0.372 | 14161 | 30284 | 229/420 |
| turbo-chain-b | 3 | 4.61 | 2162 | 553.0 | 125.3 | 460.7 | 0.564 | 14105 | 30110 | 229/420 |
| turbo-hybrid | 3 | 6.59 | 4102 | 303.0 | 124.6 | 672.2 | 0.387 | 14161 | 30051 | 229/420 |
| turbo-qad | 3 | 16.28 | 7231 | 164.7 | 31.9 | 794.1 | 0.322 | 13264 | 31895 | 232/315 |
| turbo-tree-b | 3 | 4.49 | 2184 | 558.1 | 132.3 | 444.6 | 0.585 | 14110 | 28844 | 231/390 |
| turbo-w8 | 3 | 4.64 | 2144 | 553.6 | 124.5 | 450.0 | 0.578 | 13893 | 30047 | 229/420 |
| turbo-wide-b | 3 | 4.58 | 2144 | 555.8 | 126.5 | 450.9 | 0.577 | 14102 | 28320 | 229/420 |
| w2-128k | 3 | 5.35 | 2749 | 449.8 | 112.7 | 500.8 | 0.521 | 15760 | 30427 | 231/405 |
| w2-32k | 3 | 4.72 | 2125 | 570.9 | 111.9 | 476.1 | 0.548 | 15297 | 30617 | 231/405 |
| w2-64k | 3 | 4.64 | 2103 | 573.9 | 115.3 | 468.6 | 0.557 | 15467 | 30381 | 231/405 |
| w2-aff | 3 | 4.72 | 2121 | 573.2 | 110.7 | 474.9 | 0.548 | 15273 | 29065 | 229/420 |
| w2-cache | 3 | 4.78 | 2108 | 576.7 | 111.0 | 428.2 | 0.607 | 15270 | 29553 | 229/420 |
| w2-cpu16 | 3 | 4.74 | 2124 | 571.2 | 110.6 | 482.4 | 0.539 | 15273 | 29142 | 229/420 |
| w2-cpu4 | 3 | 4.74 | 2100 | 572.7 | 111.0 | 478.3 | 0.544 | 15273 | 28957 | 229/420 |
| w2-dio | 3 | 4.72 | 2098 | 581.4 | 110.8 | 477.9 | 0.544 | 15273 | 17333 | 229/420 |
| w2-graphs-off | 3 | 4.89 | 2134 | 564.5 | 104.8 | 493.6 | 0.527 | 15250 | 29911 | 229/420 |
| w2-head | 3 | 16.64 | 3038 | 381.4 | 20.0 | 966.6 | 0.27 | 14691 | 29885 | 231/405 |
| w2-k8v4 | 3 | 4.82 | 2249 | 565.3 | 108.9 | 478.0 | 0.546 | 15171 | 29293 | 231/405 |
| w2-lock | 3 | 4.78 | 2165 | 578.0 | 108.9 | 479.0 | 0.543 | 15273 | 30712 | 229/420 |
| w2-mix | 3 | 4.64 | 2124 | 580.5 | 115.5 | 457.8 | 0.564 | 15487 | 30265 | 229/390 |
| w2-ram | 3 | 4.72 | 2106 | 574.8 | 110.7 | 475.5 | 0.547 | 15273 | 17674 | 229/420 |
| w2-rco | 3 | 4.75 | 2221 | 565.7 | 110.0 | 466.7 | 0.544 | 13617 | 28415 | 225/390 |
| w2-unpinned | 3 | 4.71 | 2096 | 573.2 | 111.1 | 483.6 | 0.538 | 15270 | 29825 | 229/420 |

### Shortened memory probes

Lookup and first JSON only. No repeated prompt.

| Profile | Hits / 2 | s | Decode t/s | GPU J | VRAM MiB |
|---|---:|---:|---:|---:|---:|
| p3-qad-plain | 2 | 11.53 | 17.3 | 1134.9 | 15389 |
| p4-qad-reserve | 2 | 10.9 | 28.2 | 667.2 | 15369 |

## Reproduction

llama.cpp [b13571](https://github.com/ggml-org/llama.cpp/releases/tag/b13571), 8aa63a888, or b13565, 223a76a1f, where indicated. Windows CUDA 13.5 x64, Clang 22.1.8. The earlier baseline without DFlash used default log verbosity. The remaining Glimmer screens used level 4. File names and hashes are pinned by the HF revision.

~~~text
llama-server -m MODEL --alias Glimmer15 --host localhost --port 9932 --no-webui --no-agent --offline -np 1 -c 8192 -b 512 -ub 256 -t 8 -tb 8 --jinja --reasoning-effort low --cache-ram 0 --fit on --fit-target 1152 -fa on -ctk f16 -ctv f16 --cors-origins http://localhost:9932 -lv 4
~~~

For d > 0 append `--spec-type draft-dflash2 --spec-draft-model DRAFT --spec-draft-n-max d --spec-draft-ngl 99`. The first Glimmer pair uses IQ3_S with d=0 and d=15. In the overrides below m is a filename suffix, ctx is context, k/v are cache types, cache is host cache MiB, cpu selects logical processors, extra appends arguments and env changes the process environment. An environment setting alone cannot confirm a kernel change.

- **amp86-128** `{"ctx": 4096, "engine": "amp86", "pp": 128}`
- **amp86-map-128** `{"ctx": 4096, "engine": "amp86", "mapped": true, "pp": 128}`
- **dio-32-a** `{"ctx": 32768, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **et-d15-b** `{"ctx": 4096, "d": 15, "engine": "meta", "port": 9936}`
- **et-plain-b** `{"ctx": 4096, "d": 0, "engine": "meta", "port": 9935}`
- **exl-d15-a** `{"ctx": 32768, "d": 15, "engine": "exl", "port": 9959}`
- **exl-d7-b** `{"ctx": 4096, "d": 7, "engine": "exl", "port": 9934}`
- **exl-plain** `{"ctx": 4096, "d": 0, "engine": "exl"}`
- **i3-b1024** `{"b": 1024, "d": 15, "m": "-IQ3_S", "ub": 512}`
- **i3-cp0** `{"ctx": 32768, "d": 15, "extra": ["--load-mode", "dio", "--ctx-checkpoints", "0"], "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **i3-d3** `{"d": 3, "m": "-IQ3_S"}`
- **i3-d7** `{"d": 7, "m": "-IQ3_S"}`
- **i3-embed** `{"ctx": 8192, "d": 15, "extra": ["--load-mode", "dio", "-ot", "^token_embd\\.weight$=CUDA0"], "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **i3-f16-old** `{"d": 15, "engine": "b13565", "m": "-IQ3_S"}`
- **i3-hybrid-pp** `{"b": 1024, "cache": 256, "ctx": 32768, "d": 15, "extra": ["--load-mode", "dio", "--ctx-checkpoints", "0"], "k": "q4_0", "m": "-IQ3_S", "t": 4, "ub": 512, "v": "q4_0"}`
- **i3-hybrid-vram** `{"ctx": 32768, "d": 15, "extra": ["--load-mode", "dio", "-ot", "^blk\\.0\\.ffn_(up|gate)\\.weight$=CPU"], "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **i3-no-fa** `{"d": 15, "fa": "off", "m": "-IQ3_S"}`
- **i3-off** `{"d": 0, "m": "-IQ3_S"}`
- **i3-q4** `{"d": 15, "k": "q4_0", "m": "-IQ3_S", "v": "q4_0"}`
- **i3-q8-16** `{"ctx": 16384, "d": 15, "k": "q8_0", "m": "-IQ3_S", "v": "q8_0"}`
- **i3-q8** `{"d": 15, "k": "q8_0", "m": "-IQ3_S", "v": "q8_0"}`
- **i3-ref** `{"d": 15, "m": "-IQ3_S"}`
- **i3-ub128** `{"d": 15, "m": "-IQ3_S", "ub": 128}`
- **i3-ub512** `{"d": 15, "m": "-IQ3_S", "ub": 512}`
- **i4-d15-a** `{"ctx": 4096, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ4_XS", "reserve": 2176, "v": "q4_0"}`
- **i4-fit-a** `{"ctx": 4096, "d": 0, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ4_XS", "reserve": 768, "v": "q4_0"}`
- **mix36-a** `{"ctx": 32768, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-Lab-Mix36", "v": "q4_0"}`
- **muse10562-i4** `{"engine": "muse", "quant": "IQ4_XS"}`
- **muse10562-q3-d0** `{"d": 0, "engine": "muse", "quant": "Q3_K_M"}`
- **muse10562-q3-d15** `{"d": 15, "engine": "muse", "quant": "Q3_K_M"}`
- **p3-h4k** `{"ctx": 4096, "d": 15, "m": "-IQ3_S"}`
- **p3-head-only** `{"d": 15, "extra": ["-ot", "^output\\.weight$=CPU"], "m": "-IQ3_S"}`
- **p3-iq2** `{"d": 15, "m": "-IQ2_M"}`
- **p4-q8draft** `{"ctx": 8192, "d": 15, "draft": "dflash-Muse-Glimmer-1.5-30B-Q8_0", "m": "-IQ3_S", "reserve": 4050}`
- **p4-qkdraft** `{"ctx": 8192, "d": 15, "draft": "dflash-Muse-Glimmer-1.5-30B-INT4-Q4_K", "k": "q8_0", "m": "-IQ3_S", "reserve": 2370, "v": "q4_0"}`
- **poly897-w1** `{"engine": "poly", "window": 1}`
- **poly897-w8** `{"engine": "poly", "window": 8}`
- **q3km-d0** `{"ctx": 4096, "d": 0, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-Q3_K_M", "reserve": 768, "v": "q4_0"}`
- **q3km-d15** `{"ctx": 4096, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-Q3_K_M", "reserve": 2176, "v": "q4_0"}`
- **Qwen4-official-a** `{"m": "qwen", "sets": {"bfcl": 200, "global_facts": 100}}`
- **reason-high** `{"ctx": 32768, "d": 15, "effort": "high", "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **reason-medium** `{"ctx": 32768, "d": 15, "effort": "medium", "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **reason-xhigh** `{"ctx": 32768, "d": 15, "effort": "xhigh", "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **sgl-i3-b** `{"ctx": 4096, "d": 0, "engine": "sgl", "port": 9964, "rankfix": true}`
- **strata10460-d0-b** `{"d": 0, "engine": "strata"}`
- **turbo-blas** `{"blas": 1, "ctx": 4096, "d": 15, "engine": "turbo", "iq3": true, "ngl": 99, "port": 9950}`
- **turbo-chain-b** `{"ctx": 16384, "d": 15, "engine": "turbo", "iq3": true, "ngl": 99, "port": 9960, "tree": 0, "w8": 0}`
- **turbo-hybrid** `{"blas": 64, "ctx": 4096, "d": 15, "engine": "turbo", "iq3": true, "ngl": 99, "port": 9951}`
- **turbo-qad** `{"ctx": 4096, "d": 15, "engine": "turbo", "iq3": false, "ngl": 43, "port": 9953}`
- **turbo-tree-b** `{"ctx": 16384, "d": 15, "engine": "turbo", "iq3": true, "ngl": 99, "port": 9961, "tree": 32, "w8": 0}`
- **turbo-w8** `{"ctx": 4096, "d": 15, "engine": "turbo", "iq3": true, "ngl": 99, "port": 9952, "w8": 1}`
- **turbo-wide-b** `{"ctx": 16384, "d": 15, "engine": "turbo", "iq3": true, "ngl": 99, "port": 9962, "tree": 0, "w8": 1}`
- **w2-128k** `{"ctx": 131072, "d": 15, "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **w2-32k** `{"ctx": 32768, "d": 15, "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **w2-64k** `{"ctx": 65536, "d": 15, "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **w2-aff** `{"cpu": [0, 2, 4, 6, 8, 10, 12, 14], "d": 15, "m": "-IQ3_S"}`
- **w2-cache** `{"cache": 512, "d": 15, "m": "-IQ3_S"}`
- **w2-cpu16** `{"d": 15, "m": "-IQ3_S", "t": 16, "tb": 16}`
- **w2-cpu4** `{"d": 15, "m": "-IQ3_S", "t": 4, "tb": 4}`
- **w2-dio** `{"d": 15, "extra": ["--load-mode", "dio"], "m": "-IQ3_S"}`
- **w2-graphs-off** `{"d": 15, "env": {"GGML_CUDA_DISABLE_GRAPHS": "1"}, "m": "-IQ3_S"}`
- **w2-head** `{"d": 15, "extra": ["-ot", "output.weight=CPU"], "m": "-IQ3_S"}`
- **w2-k8v4** `{"d": 15, "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **w2-lock** `{"d": 15, "extra": ["--load-mode", "mmap+mlock"], "m": "-IQ3_S"}`
- **w2-mix** `{"b": 1024, "cache": 256, "d": 15, "k": "q8_0", "m": "-IQ3_S", "ub": 512, "v": "q4_0"}`
- **w2-ram** `{"d": 15, "extra": ["--load-mode", "none"], "m": "-IQ3_S"}`
- **w2-rco** `{"d": 15, "m": "-IQ3_S_RCO"}`
- **w2-unpinned** `{"d": 15, "env": {"GGML_CUDA_NO_PINNED": "1"}, "m": "-IQ3_S"}`
- **p3-qad-plain** `{"ctx": 4096, "d": 0, "k": "q8_0", "m": "Muse-Glimmer-1.5-30B-INT4-Q4_K", "tasks": 2, "v": "q4_0"}`
- **p4-qad-reserve** `{"ctx": 4096, "d": 15, "draft": "dflash-Muse-Glimmer-1.5-30B-INT4-Q4_K", "k": "q8_0", "m": "Muse-Glimmer-1.5-30B-INT4-Q4_K", "reserve": 3300, "tasks": 2, "v": "q4_0"}`

Qwen4-35B-A3B Uncensored SC117 IQ2_S 96K, local Strata 0.1.81 fb649f5f43bb CUDA 13.0. Prefill 4096, KV int8, automatic expert cache, 768 MiB reserve, prompt cache interval 4096, IQ4_NL ngram, MTP depth 3. Local expert profile and snapshot remain private.

## Weights

[AtomicChat Uncensored](https://huggingface.co/AtomicChat/Muse-Glimmer-1.5-30B-Uncensored-GGUF/tree/f20fac75066605b274f66f86defa22bc4533fe5f). No additional adapter. Source order and hashes are independent of inference measurements.

- Muse-Glimmer-1.5-30B-Uncensored-IQ2_M.gguf · 9845178816 bytes · f1dd056f021fe6d74ecbfc1b24e27e4bc7d48213cb9dc6bbc40565bc11d188c6
- Muse-Glimmer-1.5-30B-Uncensored-IQ2_XXS.gguf · 7955190976 bytes · e276c981177ad76c800ffddeb91430a5aee8c89acc20f1d4f6dbbc203316d9d6
- Muse-Glimmer-1.5-30B-Uncensored-IQ3_S.gguf · 12524102336 bytes · 941fd0ab6ac8eb3ba01f5be1a962608163010f981213f29bc9c7e9c0c834f388
- Muse-Glimmer-1.5-30B-Uncensored-IQ4_XS.gguf · 15218454464 bytes · be1dfc821e7e89b16e372dff19dd22302385d3dde77ecf9c0e4290695734f9c7
- Muse-Glimmer-1.5-30B-Uncensored-Q3_K_M.gguf · 13680542176 bytes · f0683380ee9dc1b22fcf3d70b9a684ca9561c5fb3e3440a64996e3e09ac20ef3
- Muse-Glimmer-1.5-30B-Uncensored-Q4_K_M.gguf · 16935316192 bytes · 8550cacbb313e343263de526873a3b2300da712b92e7600be4e3b1301c7381a3
- Muse-Glimmer-1.5-30B-Uncensored-RCO-10650M-IQ3_S_RCO.gguf · 10649952448 bytes · 4f6695bf45e374ca2115ba8c8c2989314474f6d72f16bd2af273a53f2ddf69f8
- dflash-Muse-Glimmer-1.5-30B-Q4_0.gguf · 1573620736 bytes · ade49be1cfe1eb9c697431ebd0c86533529207ce19bebc8b98d1ecabe755611a
- dflash-Muse-Glimmer-1.5-30B-Q8_0.gguf · 2959526912 bytes · b261158ba7a3944c723da189adaa5f0f92fefe71310b4e7ae4bdd96c02331235

[Meta QAD](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B-GGUF/tree/916bf4e6737f6e99751310a7d4c569f21da516aa). Separate official weights for all files containing INT4.

- Muse-Glimmer-1.5-30B-INT4-Q4_K.gguf · 15686273440 bytes · ded20b3bb3e98b9872a53e6e4c59b4b2e4c77d793c9559ac5c534d415addeb91
- dflash-Muse-Glimmer-1.5-30B-INT4-Q4_K.gguf · 1883980192 bytes · f60ab6dee1087d830cea161e8b9aa0190fe4e1dd857a78caa892aa2664f461d2
- mmproj-Muse-Glimmer-1.5-30B-INT4.gguf · 1664293760 bytes · 7b7ccaf0d05732d42c6c41add16616086cffdf426c7c55b9460db82429da2827

## Exceptions

The first no-mmap probe failed at argument parsing. Build b13571 uses --load-mode none. Only completed screens appear above. [Earlier Volta controls](matrix.md) motivated microbatch, prefix, draft and power checks. NVML reports unsupported power management on this laptop. No voltage changes were made.



## OpenClaw and checkpoint verification

OpenClaw 2026.12.16 agent exec used an isolated state directory, a synthetic workspace, an allowlist limited to read and the local OpenAI chat endpoint. The desktop launcher initially failed a security-helper check. The same version installed from npm in the laboratory used an isolated environment. The separate project worker test used the existing local plugin code. One Node process planned the task and exited. A new Node process reopened the checkpoint, advanced the remaining stages and called the scheduler once more after completion. No production gateway or external channel was used.

| Profile | CLI exact | Reads | CLI s | Checkpoint exact | Steps | Idle | Worker s | Total J | VRAM MiB |
|---|---|---:|---:|---|---:|---|---:|---:|---:|
| oc-i3-b | True | 1 | 36.02 | True | 3 | True | 13.35 | 3327 | 14961 |
| oc-i3-long | True | 1 | 30.81 | True | 3 | True | 14.08 | 3206 | 14114 |
| oc-qwen-long | True | 1 | 23.16 | False | 5 | True | 2.51 | 1138 | 14910 |

oc-i3-b used IQ3_S at 32K with Q8_0 keys, Q4_0 values and DFlash-2 Q4_0 at 15. The worker used an hour deadline, six steps and a 1,300-token per-step budget. The clock advanced between scheduled stages. This is a process restart test, not a laptop reboot.

The two long profiles use the same IQ3_S 32K settings and the Qwen4 96K reference, respectively. Qwen recovered the correct code as its draft but returned no valid review verdict in three attempts. The worker blocked the job. The read-only CLI chain succeeded independently. The total GPU energy in the first table covers the single read and the two worker invocations. The extended chain is measured separately.

The extended CLI run follows a linked list of files and returns all values in traversal order. Timings include CLI startup.

| Profile | Exact with correct read count | Expected | Calls | s | GPU J | VRAM MiB |
|---|---|---:|---:|---:|---:|---:|
| oc-i3-long | True | 8 | 8 | 28.12 | 1431 | 14112 |
| oc-qwen-long | True | 8 | 8 | 26.28 | 1267 | 14910 |

## Internal coding and multi-turn checks

Two Python tasks compare syntax trees to a short list of permitted answers. Equivalent alternatives can miss. Generated code is never executed. One German ledger prompt checks structured JSON. The bundle fixture asks for five distinct native calls including a moved record, then a final answer. The chain stops on the first failure. Time for a partial chain is not time to solution.

| Run | Code / repair / JSON / chain | s | TTFT ms | Input t/s | Decode t/s | GPU J | tok/J | RAM MiB | VRAM MiB | Draft |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| agent-i3-a | Y / Y / Y / 6 of 6 | 12.05 | 392 | 447.1 | 102.0 | 1295.1 | 0.654 | 27868 | 14008 | 737/1515 |
| agent-iq2-a | Y / Y / Y / 6 of 6 | 12.75 | 395 | 434.6 | 82.9 | 1378.2 | 0.542 | 19351 | 11451 | 644/1410 |
| agent-mix36-a | Y / Y / Y / 6 of 6 | 13.01 | 409 | 442.2 | 91.3 | 1412.5 | 0.594 | 19847 | 12995 | 727/1545 |
| agent-qwen-a | N / Y / N / 6 of 6 | 6.92 | 327 | 165.4 | 158.5 | 528.9 | 0.794 | 26358 | 14816 | 256/316 |
| agent-rco-a | Y / Y / Y / 6 of 6 | 12.26 | 399 | 447.4 | 100.4 | 1316.2 | 0.644 | 19256 | 12337 | 741/1470 |
| agent-exl-d15-a | Y / Y / Y / 6 of 6 | 17.77 | 494 | 254.8 | 130.2 | 1574.3 | 0.473 | 22582 | 12840 | 669/1140 |
| agent-i4-d15-a | Y / Y / Y / 6 of 6 | 23.98 | 739 | 251.8 | 39.9 | 1703.3 | 0.429 | 16655 | 15424 | 640/1230 |
| agent-i4-fit-a | Y / Y / Y / 6 of 6 | 36.03 | 380 | 524.2 | 24.5 | 4115.5 | 0.197 | 15420 | 14598 | – |
| agent-q3km-d0 | Y / Y / Y / 6 of 6 | 36.76 | 388 | 465.3 | 23.6 | 4201.2 | 0.189 | 17354 | 13264 | – |
| agent-q3km-d15 | Y / Y / Y / 6 of 6 | 10.57 | 359 | 445.2 | 110.3 | 1183.8 | 0.673 | 15761 | 15062 | 688/1515 |
| agent-sgl-i3-b | Y / Y / Y / 6 of 6 | 70.29 | 745 | – | – | 7944.0 | 0.105 | 18293 | 15087 | – |

## Context occupancy and prefix reuse

Three seeded keys near 8%, 50% and 92% of the actual prompt. A second request reverses the order. The server reports cached prefix tokens. The first request checks the actual token count against the declared window. One pass is a retrieval probe.

| Run | Input tokens · exact · reused | s | TTFT ms | Input t/s | Decode t/s | GPU J | tok/J | RAM MiB | VRAM MiB | Draft |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| ctx-128 near131072 | 130630 · True · 0 | 236.88 | 234542 | 557.7 | 45.5 | 27056.4 | 0.004 | 16101 | 14616 | 89/345 |
| ctx-128 prefix131072 | 130642 · True · 130627 | 2.32 | 514 | 62.7 | 62.1 | 250.1 | 0.476 | 14410 | 14616 | 100/270 |
| ctx-16 near16384 | 15986 · True · 0 | 24.32 | 22795 | 706.8 | 66.0 | 2732.3 | 0.04 | 14567 | 14005 | 89/285 |
| ctx-16 prefix16384 | 15998 · True · 15983 | 1.61 | 327 | 82.8 | 74.3 | 175.9 | 0.58 | 14849 | 14029 | 85/240 |
| ctx-32 near32768 | 32340 · True · 0 | 49.45 | 48107 | 675.0 | 71.8 | 5602.2 | 0.019 | 16844 | 14090 | 89/240 |
| ctx-32 prefix32768 | 32352 · True · 32337 | 1.68 | 346 | 78.7 | 86.2 | 185.7 | 0.663 | 16682 | 14090 | 106/240 |
| ctx-4 near4096 | 3759 · True · 0 | 6.37 | 5470 | 706.9 | 98.7 | 675.6 | 0.151 | 14663 | 13948 | 89/180 |
| ctx-4 prefix4096 | 3771 · True · 3756 | 1.1 | 279 | 87.1 | 111.4 | 121.2 | 0.833 | 14807 | 13948 | 89/165 |
| ctx-64 near65536 | 65100 · True · 0 | 106.02 | 103384 | 631.2 | 50.5 | 12089.6 | 0.012 | 16536 | 14260 | 110/435 |
| ctx-64 prefix65536 | 65112 · True · 65097 | 1.91 | 396 | 75.1 | 71.6 | 189.9 | 0.606 | 15085 | 14260 | 97/255 |
| ctx-8 near8192 | 7887 · True · 0 | 12.21 | 11209 | 714.7 | 90.6 | 1343.9 | 0.076 | 14311 | 13947 | 88/195 |
| ctx-8 prefix8192 | 7899 · True · 7884 | 1.46 | 289 | 85.7 | 93.9 | 162.5 | 0.726 | 14320 | 13947 | 102/225 |
| ctx-turbo-chain-b near16384 | 15986 · True · 145 | 24.57 | 23489 | 678.0 | 89.4 | 2795.6 | 0.037 | 30080 | 14105 | 88/225 |
| ctx-turbo-chain-b prefix16384 | 15998 · True · 15983 | 1.58 | 416 | 49.6 | 97.6 | 167.8 | 0.721 | 29896 | 14102 | 104/240 |
| ctx-turbo-wide-b near16384 | 15986 · True · 145 | 24.54 | 23462 | 679.6 | 89.7 | 2792.4 | 0.037 | 28495 | 14104 | 88/225 |
| ctx-turbo-wide-b prefix16384 | 15998 · True · 15983 | 1.59 | 429 | 49.6 | 98.1 | 166.8 | 0.725 | 28651 | 14104 | 104/240 |

## Small selection screen

Four BFCL parallel_multiple tasks and six MMLU College Computer Science questions selected by Python Random(741), sequential samples without replacement from 200 and 100 items respectively. Sorted within each set. All requests use 512 generated tokens. These small samples only guide candidate selection. Overlap with BFCL is excluded from all official totals.

| Run | BFCL / CS / length stops | s | TTFT ms | Input t/s | Decode t/s | GPU J | tok/J | RAM MiB | VRAM MiB | Draft |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| subset-i2-sample | 4 / 6 / 0 | 34.42 | 610 | 579.1 | 69.2 | 3862.3 | 0.473 | 25546 | 11562 | 1536/4215 |
| subset-i4-d15-a | 4 / 6 / 0 | 82.27 | 1066 | 362.0 | 26.0 | 5568.0 | 0.325 | 18034 | 15460 | 1490/4635 |
| subset-q3km-d15 | 4 / 5 / 0 | 35.26 | 593 | 567.4 | 77.9 | 4000.6 | 0.527 | 15752 | 15062 | 1717/5700 |

## Reasoning budget sensitivity

The streaming screen repeated with a 1,024-token cap for each request. The short screen above has much smaller budgets.

| Run | Hits / reasoning tokens / length stops | s | TTFT ms | Input t/s | Decode t/s | GPU J | tok/J | RAM MiB | VRAM MiB | Draft |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| cap-high | 3 / 976 / 0 | 15.16 | 345 | 584.2 | 89.0 | 1668.7 | 0.682 | 16831 | 14113 | 976/2385 |
| cap-low | 3 / 99 / 0 | 4.65 | 339 | 575.4 | 114.8 | 462.1 | 0.565 | 23525 | 14113 | 231/405 |
| cap-medium | 3 / 828 / 0 | 14.41 | 342 | 572.5 | 82.3 | 1578.2 | 0.627 | 22693 | 14116 | 839/2235 |
| cap-xhigh | 3 / 808 / 0 | 12.84 | 333 | 581.7 | 92.5 | 1408.8 | 0.689 | 15624 | 14090 | 838/1935 |

## Record filtering

The same seeded lookup with client-side selection of the requested log numbers before inference. This requires an indexable record format and excludes the index build time.

| Run | Input tokens · exact · reused | s | TTFT ms | Input t/s | Decode t/s | GPU J | tok/J | RAM MiB | VRAM MiB | Draft |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| compress-i3 filter4096 | 215 · True · 0 | 1.4 | 666 | 428.9 | 121.2 | 105.3 | 0.997 | 20914 | 14106 | 94/150 |
| compress-i3 filter8192 | 215 · True · 145 | 1.11 | 371 | 262.8 | 127.1 | 122.4 | 0.858 | 20986 | 14106 | 94/150 |
| compress-i3 filter16384 | 217 · True · 145 | 1.22 | 395 | 272.7 | 117.8 | 127.1 | 0.842 | 21059 | 14106 | 95/165 |
| compress-i3 filter32768 | 219 · True · 145 | 0.89 | 387 | 281.3 | 166.5 | 89.4 | 1.086 | 21115 | 14106 | 89/105 |
| compress-i3 filter65536 | 219 · True · 145 | 1.14 | 398 | 274.9 | 145.7 | 109.0 | 1.11 | 21225 | 14106 | 110/150 |
| compress-i3 filter131072 | 221 · True · 145 | 1.2 | 372 | 287.1 | 122.2 | 104.1 | 1.067 | 21327 | 14106 | 99/165 |

## Separate vision screen

Three synthetic 448×336 PNG inputs test color, OCR and counting. Exact text, 384-token budget.

| Run | Hits | s | TTFT ms | Input t/s | Decode t/s | GPU J | tok/J | RAM MiB | VRAM MiB | Draft |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| vision-i2-gpu-a | 3/3 | 6.11 | 784 | 322.6 | 53.1 | 618.0 | 0.311 | 14752 | 13221 | 150/585 |
| vision-i2-gpu-d0 | 2/3 | 9.58 | 816 | 332.8 | 23.9 | 1032.4 | 0.165 | 25801 | 11555 | – |
| vision-i3-cpu-a | 3/3 | 43.78 | 13757 | 19.1 | 68.0 | 1718.9 | 0.106 | 26992 | 13855 | 147/480 |
| vision-i3-gpu-a | 3/3 | 10.9 | 802 | 343.8 | 21.3 | 1190.0 | 0.153 | 13220 | 13985 | – |
| vision-i3-gpu-d15 | 3/3 | 5.32 | 826 | 309.0 | 68.6 | 525.5 | 0.346 | 26462 | 15786 | 147/480 |

## Established vision subset

[MMMU-Pro](https://huggingface.co/datasets/MMMU/MMMU_Pro/tree/0d7426df4ccb3d8704a992fe6850abee7c262127) standard (10 options), all 60 Design tasks in file order. Original single images, zero shot, 512 tokens, exact option letter. Only this subject is scored. No comparison to the full Meta evaluation.

| Run | Design | s | TTFT ms | Input t/s | Decode t/s | GPU J | tok/J | RAM MiB | VRAM MiB | Draft |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| mmmu-design-i3-d15 | 44/60 | 309.73 | 1182 | 389.0 | 38.3 | 34998.1 | 0.241 | 17977 | 15819 | 5698/40026 |
| mmmu-design-i3-gpu | 43/60 | 519.23 | 1208 | 404.2 | 19.7 | 59178.0 | 0.144 | 15613 | 14130 | – |

The second profile adds the Q4_0 assistant at 15, changes the microbatch from 256 to 128 and reserves 1,728 MiB. It reduces summed time by 40.3% and GPU energy by 40.9%. The original alone passed 2 tasks. The second alone passed 3. Exact paired p = 1.0000.

| Profile | At limit | Output tokens | Reasoning | Peak °C | Thermal samples |
|---|---:|---:|---:|---:|---:|
| mmmu-design-i3-gpu | 1 | 8519 | 7865 | 86 | 0 |
| mmmu-design-i3-d15 | 1 | 8427 | 7774 | 80 | 0 |

## Parser diagnostics

Four replays compare streamed fragments, ordinary responses and recipients from a raw templated completion. Different token sequences can change the recipient list. These diagnostic replays never enter the score.

| Case | Stream | Ordinary | Raw | Stream match | Ordinary match |
|---|---|---|---|---|---|
| parallel_multiple_0 | math_toolkit_sum_of_multiples, math_toolkit_product_of_primes | math_toolkit_sum_of_multiples, math_toolkit_product_of_primes | math_toolkit_sum_of_multiples, math_toolkit_product_of_primes | True | True |
| parallel_multiple_21 | data_loading | data_loading | data_loading | False | False |
| parallel_multiple_26 | bank_get_transaction_history | bank_get_transaction_history | bank_get_transaction_history | False | False |
| parallel_multiple_31 | lawsuit_fetch_details, lawsuit_fetch_details | lawsuit_fetch_details, lawsuit_fetch_details | lawsuit_fetch_details, lawsuit_fetch_details | False | False |

### Additional profile overrides

- **agent-i3-a** `{"ctx": 32768, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **agent-iq2-a** `{"ctx": 32768, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ2_M", "v": "q4_0"}`
- **agent-mix36-a** `{"ctx": 32768, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-Lab-Mix36", "v": "q4_0"}`
- **agent-qwen-a** `{"m": "qwen"}`
- **agent-rco-a** `{"ctx": 32768, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S_RCO", "v": "q4_0"}`
- **cap-high** `{"ctx": 32768, "d": 15, "effort": "high", "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "screen_cap": 1024, "v": "q4_0"}`
- **cap-low** `{"ctx": 32768, "d": 15, "effort": "low", "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "screen_cap": 1024, "v": "q4_0"}`
- **cap-medium** `{"ctx": 32768, "d": 15, "effort": "medium", "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "screen_cap": 1024, "v": "q4_0"}`
- **cap-xhigh** `{"ctx": 32768, "d": 15, "effort": "xhigh", "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "screen_cap": 1024, "v": "q4_0"}`
- **compress-i3** `{"ctx": 32768, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **ctx-128** `{"ctx": 131072, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **ctx-16** `{"ctx": 16384, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **ctx-32** `{"ctx": 32768, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **ctx-4** `{"ctx": 4096, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **ctx-64** `{"ctx": 65536, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **ctx-8** `{"ctx": 8192, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **mmmu-design-i3-d15** `{"ctx": 8192, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "reserve": 1728, "ub": 128, "v": "q4_0", "vision": "mmproj-Muse-Glimmer-1.5-30B-INT4"}`
- **mmmu-design-i3-gpu** `{"ctx": 8192, "d": 0, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "v": "q4_0", "vision": "mmproj-Muse-Glimmer-1.5-30B-INT4"}`
- **parse-i3-a** `{"d": 15, "m": "-IQ3_S"}`
- **vision-i2-gpu-a** `{"ctx": 8192, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ2_M", "v": "q4_0", "vision": "mmproj-Muse-Glimmer-1.5-30B-INT4"}`
- **vision-i2-gpu-d0** `{"ctx": 8192, "d": 0, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ2_M", "v": "q4_0", "vision": "mmproj-Muse-Glimmer-1.5-30B-INT4"}`
- **vision-i3-cpu-a** `{"ctx": 8192, "d": 15, "extra": ["--load-mode", "dio", "--no-mmproj-offload"], "k": "q8_0", "m": "-IQ3_S", "v": "q4_0", "vision": "mmproj-Muse-Glimmer-1.5-30B-INT4"}`
- **vision-i3-gpu-a** `{"ctx": 8192, "d": 0, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "v": "q4_0", "vision": "mmproj-Muse-Glimmer-1.5-30B-INT4"}`
- **vision-i3-gpu-d15** `{"ctx": 8192, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ3_S", "reserve": 1728, "ub": 128, "v": "q4_0", "vision": "mmproj-Muse-Glimmer-1.5-30B-INT4"}`
- **agent-exl-d15-a** `{"ctx": 32768, "d": 15, "engine": "exl", "port": 9959}`
- **subset-i2-sample** `{"ctx": 32768, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ2_M", "v": "q4_0"}`
- **agent-i4-d15-a** `{"ctx": 4096, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ4_XS", "reserve": 2176, "v": "q4_0"}`
- **subset-i4-d15-a** `{"ctx": 4096, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ4_XS", "reserve": 2176, "v": "q4_0"}`
- **agent-i4-fit-a** `{"ctx": 4096, "d": 0, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-IQ4_XS", "reserve": 768, "v": "q4_0"}`
- **agent-q3km-d0** `{"ctx": 4096, "d": 0, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-Q3_K_M", "reserve": 768, "v": "q4_0"}`
- **agent-q3km-d15** `{"ctx": 4096, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-Q3_K_M", "reserve": 2176, "v": "q4_0"}`
- **subset-q3km-d15** `{"ctx": 4096, "d": 15, "extra": ["--load-mode", "dio"], "k": "q8_0", "m": "-Q3_K_M", "reserve": 2176, "v": "q4_0"}`
- **agent-sgl-i3-b** `{"ctx": 4096, "d": 0, "engine": "sgl", "port": 9964, "rankfix": true}`
- **ctx-turbo-chain-b** `{"ctx": 16384, "d": 15, "engine": "turbo", "iq3": true, "ngl": 99, "port": 9960, "tree": 0, "w8": 0}`
- **ctx-turbo-wide-b** `{"ctx": 16384, "d": 15, "engine": "turbo", "iq3": true, "ngl": 99, "port": 9962, "tree": 0, "w8": 1}`

## Selected device allocations

Sizes are the buffers listed during loading in MiB, summed across target and draft. GPU layer counts include the output head. Host model buffers include CPU-mapped or pinned tables. A tensor override can move individual tensors without changing the layer count. KV figures are allocated CUDA buffers. Encoder, compute workspace, desktop and driver memory make the device-wide peak a different quantity. The fallback column records an explicit warning about conversion to FP16. A missing warning alone does not establish a kernel hit.

| Profile | GPU layers | CUDA weights | Host weights | GPU KV | Vector fallback | Initial GPU | Peak GPU |
|---|---|---:|---:|---:|---|---:|---:|
| ctx-128 | 53/53 + 6/6 | 12868.54 | 551.09 | 756.68 | False | 228 | 14616.0 |
| ctx-16 | 53/53 + 6/6 | 12868.54 | 551.09 | 165.18 | False | 211 | 14028.6 |
| ctx-32 | 53/53 + 6/6 | 12868.54 | 551.09 | 249.68 | False | 254 | 14089.9 |
| ctx-4 | 53/53 + 6/6 | 12868.54 | 551.09 | 101.8 | False | 234 | 13947.8 |
| ctx-64 | 53/53 + 6/6 | 12868.54 | 551.09 | 418.68 | False | 228 | 14260.0 |
| ctx-8 | 53/53 + 6/6 | 12868.54 | 551.09 | 122.93 | False | 234 | 13947.0 |
| dio-32-a | 53/53 + 6/6 | 12868.54 | 551.09 | 249.68 | True | 127 | 13988.4 |
| i3-embed | 53/53 + 6/6 | 13419.62 | 0 | 122.93 | True | 255 | 14534.1 |
| i3-hybrid-vram | 53/53 + 6/6 | 12759.61 | 660.01 | 249.68 | True | 255 | 14006.1 |
| i4-d15-a | 49/53 + 6/6 | 14325.7 | 1663.46 | 97.44 | True | 228 | 15460.1 |
| i4-fit-a | 53/53 | 13819.57 | 681.34 | 56.8 | True | 228 | 14598.0 |
| mix36-a | 53/53 + 6/6 | 11870.38 | 551.09 | 249.68 | True | 126 | 12994.7 |
| p4-q8draft | 50/53 + 6/6 | 13594.39 | 1146.95 | 230.0 | False | 1100 | 15661.4 |
| p4-qad-reserve | 43/53 + 6/6 | 13412.92 | 3318.38 | 91.23 | True | 1100 | 15369.4 |
| p4-qkdraft | 53/53 + 6/6 | 13164.53 | 551.09 | 122.93 | True | 1100 | 15129.4 |
| q3km-d0 | 53/53 | 12483.16 | 551.09 | 56.8 | True | 251 | 13270.8 |
| q3km-d15 | 53/53 + 6/6 | 13971.4 | 551.09 | 101.8 | True | 228 | 15062.0 |
| vision-i2-gpu-a | 53/53 + 6/6 | 10313.72 | 551.09 | 122.93 | True | 126 | 13221.4 |
| vision-i2-gpu-d0 | 53/53 | 8825.48 | 551.09 | 77.93 | True | 251 | 11554.8 |
| vision-i3-cpu-a | 53/53 + 6/6 | 12868.54 | 551.09 | 122.93 | True | 126 | 13855.4 |
| vision-i3-gpu-a | 53/53 | 11380.3 | 551.09 | 77.93 | True | 126 | 13985.4 |
| vision-i3-gpu-d15 | 53/53 + 6/6 | 12868.54 | 551.09 | 122.93 | True | 255 | 15786.1 |

## Prior laptop results

The project archive contains the same four short exact checks, tool and chain probes, and the 20-row invoice twice. Only the two low-reasoning rows use the same explicit effort as the current short suite. These data come from older processes with different warm-up and memory states. They do not enter any new averages.

| Original local record | Exact | Tool and chain | s | Decode t/s | Invoice rows | Invoice times |
|---|---:|---|---:|---:|---|---|
| Qwen4 default effort | 2/4 | Both passed | 4.94 | 179.83 | 40/40 | 1.84 and 1.28 s |
| Qwen4 low | 3/4 | Both passed | 8.28 | 147.19 | 40/40 | 2.85 and 1.94 s |
| Qwen4 low plain | 3/4 | Both passed | 6.06 | 131.43 | 40/40 | 3.27 and 2.80 s |

A higher decode rate did not always reduce the time needed to finish the short suite. The new comparison therefore records wall time, token counts, native tool outcomes, repeated structured output and energy independently.


## Interpretation and limitations

Both A runs finished all 200 BFCL requests. Qwen missed 14 call counts and 11 argument or function matches. Glimmer emitted too few calls on 25 requests and failed seven further matches. All 200 Glimmer streams ended with tool_calls. The API can return multiple distinct calls. In this protocol, asking for intermediate tool results before finishing the batch loses credit. Executing a guessed tool or feeding the answer back would change the task.

In the 8K IQ3_S reference llama.cpp logged 53/53 target layers and 6/6 draft layers on the GPU. It also kept 551.09 MiB of target weights CPU-mapped. A short prompt inside a 128K allocation does not establish 128K recall. The first QAD plus draft attempt failed to allocate 1,870,902,272 bytes for the assistant. The QAD target alone ran with 51/53 layers offloaded. An early unanchored output override also matched attention projections. Only p3-head-only isolates the output head. That correction still increased elapsed time from 4.74 to 11.75 seconds in the three-request probe.

## How earlier work informed this run

The local Qwen baseline and earlier V100 experiments have different hardware and protocols. [GPT-OSS R570](experiments/R570.md) prompted a full parallel function category with unique IDs. [The R583 parser comparison](experiments/R583.md) motivated keeping parsing failures visible. The OmniCoder MTP work motivated comparing exact outputs with and without a draft. The batch, cache and CPU controls reuse earlier experimental axes. A Volta-specific weight conversion or a Qwen MTP head cannot be assumed compatible with a dense Muse target.

## Technical sources

- [Meta overview](https://research.meta.ai/blog/muse-glimmer-1-5), [model card](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B) and [Muse Inference](https://github.com/meta-models/muse-inference). Ampere SM86 lacks Blackwell native NVFP4. The study distinguishes datacenter SM80, laptop SM86, Ada SM89 and consumer Blackwell SM120. No rates from other GPUs enter the results.
- [ggml-org weights](https://huggingface.co/ggml-org/Muse-Glimmer-1.5-30B-GGUF), [Unsloth](https://huggingface.co/unsloth/Muse-Glimmer-1.5-30B-GGUF), [vision changes](https://github.com/ggml-org/llama.cpp/pull/35153) and [SoloSpec proposal](https://github.com/ggml-org/llama.cpp/pull/35316). A different assistant or rank-one edit changes the experiment. No extra edit was stacked onto AtomicChat.
- [PolyStrata 897](https://github.com/simplexai-labs/PolyStrata/pull/897), [Strata 10460](https://github.com/Niko1221/Strata/pull/10460), [Strata 10562](https://github.com/Niko1221/Strata/pull/10562), [ExLlamaV3](https://github.com/turboderp-org/exllamav3), [Glimmer EXL3 CPP](https://github.com/snirjhar-colab/glimmer-exl3-cpp) and [tree patch](https://github.com/NevermindNilas/glimmer-turbo). Build status and inference are separate.
- [RTX 3090 notes](https://doug.sh/posts/glimmer-vllm-rtx-3090/), [Basalt](https://github.com/jesdga95/basalt/blob/main/docs/models/museglimmer.md) and [Ampere fork](https://github.com/dunkman/Basalt-Ampere). A 24 GB card has a materially different memory budget.
- [DFlash](https://arxiv.org/abs/2602.06036), [Marlin](https://arxiv.org/abs/2408.11743), [QServe](https://arxiv.org/abs/2405.04532). These papers inform the test design. Throughput figures come from local inference.


## Additional engine and draft notes

- **Glimmer EXL3 CPP** [04113b9](https://github.com/snirjhar-colab/glimmer-exl3-cpp/tree/04113b9), ExLlamaV3 1.7.5, Python 3.12.9, Torch 2.10.0+cu128, CUDA 12.8.93, Ubuntu 22.04 under WSL. [3.0 bpw target H6 V6](https://huggingface.co/snirjhar-colab/Muse-Glimmer-1.5-30B-OpenUncensored-EXL3-3.0bpw-H6-V6/tree/96f636317757fd0e965ff09d027a19e425a6f733), [3.0 bpw draft](https://huggingface.co/Honkware/Muse-Glimmer-1.5-30B-assistant-exl3-3.0bpw/tree/1cf5d8c26579afced7f6a26b96059b4a9acb882e). The first polling client received 401. The authenticated loopback client used the same loaded process for the complete three-task run. The unauthenticated supervisor recorded an early process exit after the final response. Lookup, JSON and repeated JSON took 11.09, 10.40 and 4.25 seconds. The following three startup probes (EXL with draft, ExecuTorch with and without draft) hit a port still in TIME_WAIT. They yielded no inference and require separate ports.
- **Meta QAD** with matching Q4_K draft and 3300 MiB reserve placed 43/53 layers on the GPU. Its two requests passed. The larger Q8_0 draft with IQ3_S left 50/53 layers on device at 4050 MiB reserve. The Q4_K draft with IQ3_S and Q8_0/Q4_0 KV kept all 53 layers on the device. These are joint settings. They do not isolate draft precision from reserve and cache changes.
- **Lab Mix36** is a local tensor-level combination of the pinned AtomicChat IQ3_S and IQ2_M GGUF files. The IQ3_S file supplies the header, attention, embeddings, head, all FFN down projections and boundary layers. Replace exactly the 72 FFN gate and up tensors from blocks 8 through 43 with the IQ2_S tensors from the IQ2_M file. Repack in source offset order with 32-byte alignment, updating type and offset fields. Verify matching templates, all 731 names and shapes, the F32 tensors and the final digest. Size 11,477,459,648 bytes. SHA-256 b5e8072348bd649b192b74160c197672101d97f85d0753fe761a5ab28d6c7c5b. This is a byte-preserving splice of packed tensors. It has no new calibration pass.

~~~text
GLIMMER_MODEL=TARGET GLIMMER_DRAFT=ASSISTANT ./glimmer-exl3-cpp --profile compact --draft 0 --ctx 4096 --kv Q6 --vision off --ram 256 --effort low --host localhost --port 9932
~~~

For EXL speculative probes change draft to 7 and use the recorded local port. A locally generated credential is required. All ports refer to loopback. Windows peak RAM includes WSL and other programs. A Linux process RSS is not inferred from the WSL forwarding process.


## CUDA runtime comparison

The second EXL attempt used a client that reads only its own lab API credential. EXL3 at seven proposals completed all three prompts on port 9934. Its server reported 223 accepted suggestions out of 259, including 95/105 on each JSON case. With no draft the first request took 11.09 s, with the draft 6.82 s. The EXL target shards total 14,602,165,613 bytes including vision, and the draft shards total 1,387,982,328 bytes.

[Meta ExecuTorch](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B-ExecuTorch/tree/e290bb1556dce9ffc4d90b19ee819ea3b5ad89f9/cuda-int4-text) used the text-only INT4 export with [Muse Inference](https://github.com/meta-models/muse-inference/tree/3b5f4d2c176cfd2a0e26d38f4eef993bda743196). The CUDA worker selected the compute_80 PTX fallback on SM86. Files were model.pte (341,855,424 bytes) and aoti_cuda_blob.ptd (16,130,275,456 bytes).

~~~text
muse-inference serve --model MODEL_DIR/model.pte --context 4096 --concurrency 1 --prefix-cache-entries 0 --default-max-tokens 512 --host localhost --port 9935 --no-dflash
muse-inference serve --model MODEL_DIR/model.pte --context 4096 --concurrency 1 --prefix-cache-entries 0 --default-max-tokens 512 --host localhost --port 9936 --dflash --dflash-n-draft 15
~~~

Both HTTP tests passed all three tasks. Meta did not expose per-stage timings or draft acceptance in these streams. The 15-token run used 6,494 GPU joules against 1,271 without the draft. The last two calls took 24.78 and 24.71 seconds with the draft versus 4.37 and 4.27 seconds without. WDDM reported 1.31 GB shared GPU memory during the draft run. Shared memory is system-wide. Graph capture finished before the final request. This is consistent with severe memory pressure.

## Additional GGUF inspections

The [Unsloth revision](https://huggingface.co/unsloth/Muse-Glimmer-1.5-30B-GGUF) and the official Meta Q4_K share the template hash, all 731 tensor names, shapes, types and packed lengths. The UD-Q4_K_XL file is 320 bytes smaller. Reconstructing the Unsloth file with its own header and Meta payloads reordered by name yielded a different SHA-256. Six of seven 4 KiB probes differed. The two exports remain separate candidates.

The UD-IQ3_M gate projections include 32 IQ3_S, 12 Q4_K and eight IQ3_XXS matrices. In UD-IQ2_XXS only four of 52 gate tensors are IQ2_XXS. AtomicChat IQ2_XXS uses that format for all 52 gates. AtomicChat IQ4_XS keeps V at Q5_K and the output at Q6_K. These are tensor-directory observations. A header probe is not a successful inference run.

## Serving alternatives

[vLLM 0.35.0 Marlin](https://github.com/vllm-project/vllm/blob/v0.35.0/vllm/model_executor/layers/quantization/utils/marlin_utils_fp4.py) accepts a CUDA device of capability 7.5 or greater for weight-only FP4. Native FP4 execution is a different path. [SGLang 1.0.1](https://github.com/sgl-project/sglang/blob/v1.0.1/python/sglang/srt/model_loader/gguf_name_maps.py) has a Glimmer GGUF name map. Its [recipe](https://github.com/sgl-project/sglang/blob/ad1c22dcfcc6ae41c550186cfef021574e2e2c94/docs/cookbook/autoregressive/Meta/MuseGlimmer1.5.mdx) requires a separate tokenizer and describes standard text-only decoding for the Q4_K file. Standard AWQ and GPTQ candidates in the survey were approximately 22.2–22.3 GB. The [smaller HGPTQ variant](https://huggingface.co/nchapman/Muse-Glimmer-1.5-30B-W4A16-HGPTQ) uses custom vocabulary kernels. No generic AWQ result can be inferred from that file.


## Native SM86 probes

The experimental Linux builds use Ubuntu 22.04 on WSL, GCC 11.4.0, nvcc 12.8.93, CMake CUDA architecture 86 and one GPU. These launchers use process groups and a local heartbeat. The native Strata tests use the same rendered three prompts through the GEN line protocol. Timings on that interface exclude loading. The OpenAI client is measured separately.

PolyStrata [5090b679](https://github.com/simplexai-labs/PolyStrata/pull/897) used Meta Q4_K with --model MODEL --serve --max-context 4096 --prompt-batch 128 --window 1 or 8. Both processes reported engine exit zero and all three DONE records. A wrapper returned 1 after the engine had exited successfully. Both supervisor assertions remain in the audit logs. The wrapper now preserves the native exit status. The lookup window accepted 34/51 proposed tokens. Window 1 is serial.

The [Strata unified branch](https://github.com/Niko1221/Strata/pull/10460) at 3aa481a4 built the strata-glimmer entry point. The first tokenizer rejected the llama4 pre-tokenizer label on the AtomicChat file before inference. The original [Meta tokenizer](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B/tree/4bc2b4050e6e7ea0d989131dbe55d7eb5b1a72aa) and the Meta GGUF frontend agreed on all 1,288, 175 and 175 input IDs. A second check verifies the embedded template and special symbol IDs. A clean target rebuild succeeded after a shell error at the end of the first build script.

The [Glimmer Turbo patch](https://github.com/NevermindNilas/glimmer-turbo/tree/ae78e6a8d62210a5c3fa80c8fb906c81b1fa807c) uses [llama.cpp e922afc6](https://github.com/ggml-org/llama.cpp/tree/e922afc6eaafefa3aafe1ef5a806643171b46841). The lab adds a dispatch option inside the supported type and shared-memory guards of ggml_cuda_should_use_mmq. On CC 860, a positive LAB_BLAS_FROM threshold returns false for ne11 at or above the threshold, allowing fallback. Zero retains the original route. An activation log confirms the dispatch decision only. No kernel-level trace is implied. The original and modified CUDA libraries have separate hashes.

The first turbo-chain attempt stopped at the BF16 check in ggml_dflash2_lattice. The AtomicChat Q4_0 draft stores both selector tables as Q4_0. The overlapping tree setup with the same incompatibility was stopped at load time. The later Turbo runs use the official Q4_K draft with both selector tables in BF16. The normal Windows release does support the Q4_0 assistant.

| Build run | Tree rows | BLAS from | W8 | SM86 branch | Fallback hit | Replies |
|---|---:|---:|---:|---|---|---:|
| turbo-blas | 0 | 1 | 0 | True | True | 3 |
| turbo-chain-b | 0 | 0 | 0 | True | False | 3 |
| turbo-chain | 0 | 0 | 0 | False | False | 0 |
| turbo-hybrid | 0 | 64 | 0 | True | True | 3 |
| turbo-qad | 0 | 0 | 0 | True | False | 3 |
| turbo-tree-b | 32 | 0 | 0 | True | False | 3 |
| turbo-tree | 32 | 0 | 0 | False | False | 0 |
| turbo-w8 | 0 | 0 | 1 | True | False | 3 |
| turbo-wide-b | 0 | 0 | 1 | True | False | 3 |

### Additional tensor maps

| File | Bytes | FFN gates | Value projections | Output | SHA-256 prefix |
|---|---:|---|---|---|---|
| [Muse-Glimmer-1.5-30B-Uncensored-IQ2_XS.gguf](https://huggingface.co/AtomicChat/Muse-Glimmer-1.5-30B-Uncensored-GGUF/blob/f20fac75066605b274f66f86defa22bc4533fe5f/Muse-Glimmer-1.5-30B-Uncensored-IQ2_XS.gguf) | 8713868480 | IQ2_XS × 52 | Q4_K × 52 | Q5_K × 1 | 205230d283b2 |
| [Muse-Glimmer-1.5-30B-Uncensored-IQ2_XXS.gguf](https://huggingface.co/AtomicChat/Muse-Glimmer-1.5-30B-Uncensored-GGUF/blob/f20fac75066605b274f66f86defa22bc4533fe5f/Muse-Glimmer-1.5-30B-Uncensored-IQ2_XXS.gguf) | 7955190976 | IQ2_XXS × 52 | Q4_K × 52 | Q5_K × 1 | e276c981177a |
| [Muse-Glimmer-1.5-30B-Uncensored-IQ4_XS.gguf](https://huggingface.co/AtomicChat/Muse-Glimmer-1.5-30B-Uncensored-GGUF/blob/f20fac75066605b274f66f86defa22bc4533fe5f/Muse-Glimmer-1.5-30B-Uncensored-IQ4_XS.gguf) | 15218454464 | IQ4_XS × 52 | Q5_K × 52 | Q6_K × 1 | be1dfc821e7e |
| [Muse-Glimmer-1.5-30B-Uncensored-Q2_K.gguf](https://huggingface.co/AtomicChat/Muse-Glimmer-1.5-30B-Uncensored-GGUF/blob/f20fac75066605b274f66f86defa22bc4533fe5f/Muse-Glimmer-1.5-30B-Uncensored-Q2_K.gguf) | 10686723520 | Q2_K × 52 | Q4_K × 52 | Q6_K × 1 | 0b4dd0dbfdd5 |
| [Muse-Glimmer-1.5-30B-Uncensored-Q3_K_M.gguf](https://huggingface.co/AtomicChat/Muse-Glimmer-1.5-30B-Uncensored-GGUF/blob/f20fac75066605b274f66f86defa22bc4533fe5f/Muse-Glimmer-1.5-30B-Uncensored-Q3_K_M.gguf) | 13680542176 | Q3_K × 52 | Q5_K × 2, Q4_K × 50 | Q6_K × 1 | f0683380ee9d |
| [Muse-Glimmer-1.5-30B-Uncensored-Q4_K_M.gguf](https://huggingface.co/AtomicChat/Muse-Glimmer-1.5-30B-Uncensored-GGUF/blob/f20fac75066605b274f66f86defa22bc4533fe5f/Muse-Glimmer-1.5-30B-Uncensored-Q4_K_M.gguf) | 16935316192 | Q4_K × 52 | Q6_K × 26, Q4_K × 26 | Q6_K × 1 | 8550cacbb313 |
| [Muse-Glimmer-1.5-30B-Uncensored.i1-IQ3_M.gguf](https://huggingface.co/mradermacher/Muse-Glimmer-1.5-30B-Uncensored-i1-GGUF/blob/94cfe002de74650ee80f4e6843cc95248514b997/Muse-Glimmer-1.5-30B-Uncensored.i1-IQ3_M.gguf) | 12818298112 | IQ3_S × 52 | Q4_K × 52 | Q6_K × 1 | ce382de2e316 |
| [Muse-Glimmer-1.5-30B-UD-IQ2_XXS.gguf](https://huggingface.co/unsloth/Muse-Glimmer-1.5-30B-GGUF/blob/3fd47b689ebdc2e160b537717cae869a85e1811a/Muse-Glimmer-1.5-30B-UD-IQ2_XXS.gguf) | 10740580128 | IQ2_S × 20, IQ2_XXS × 4, IQ3_S × 24, IQ3_XXS × 4 | IQ2_S × 4, IQ3_XXS × 24, Q4_K × 24 | IQ3_S × 1 | e47bd96abd79 |
| [Muse-Glimmer-1.5-30B-UD-IQ3_M.gguf](https://huggingface.co/unsloth/Muse-Glimmer-1.5-30B-GGUF/blob/3fd47b689ebdc2e160b537717cae869a85e1811a/Muse-Glimmer-1.5-30B-UD-IQ3_M.gguf) | 13354025248 | IQ3_XXS × 8, IQ3_S × 32, Q4_K × 12 | Q4_K × 48, Q5_K × 4 | Q4_K × 1 | 35f3b01dde6e |
| [Muse-Glimmer-1.5-30B-UD-Q4_K_XL.gguf](https://huggingface.co/unsloth/Muse-Glimmer-1.5-30B-GGUF/blob/3fd47b689ebdc2e160b537717cae869a85e1811a/Muse-Glimmer-1.5-30B-UD-Q4_K_XL.gguf) | 15686273120 | Q4_K × 52 | Q4_K × 52 | Q4_K × 1 | 638bff03d01a |

The names in the tensor map table are revision links. The original model hashes refer to the full files on the hub. Header-only probes never count as benchmark results.

The parser replay found the same ordered tool names in all three paths for the four sampled tasks. On three missed tasks the raw generations already omitted required calls. These cases do not implicate the streaming client. No extrapolation to all errors is made.

## Additional SM86-specific tests

The Turbo W8 environment switch changes the number of attention rows scheduled per CUDA block. [The patch](https://github.com/NevermindNilas/glimmer-turbo/blob/ae78e6a8d62210a5c3fa80c8fb906c81b1fa807c/patches/glimmer-w8-attn.patch) requires at least 120 batches of 64 cache rows, a row count divisible by eight and a group product of at least 480. The 4K run cannot establish a W8 gain. In the 4K screen the default dispatch with this switch completed in 4.64 s. The two forced fallbacks took 6.83 and 6.59 s. All three accepted 229 of 420 draft proposals. The hybrid threshold is 64. Multi-process cold loading from Windows-mounted files in WSL took over 100 seconds for the IQ3_S target with its draft.

~~~text
LAB_BLAS_FROM=0 GLIMMER_ATTN_W8=0 llama-server -m TARGET -ngl 99 -fa on -np 1 -c 4096 -ctk q8_0 -ctv q8_0 -b 256 -ub 128 -t 8 --alias Glimmer15 --jinja --offline --no-webui --reasoning-effort low --host localhost --port PORT --cors-origins http://localhost:PORT --model-draft META_Q4_K_ASSISTANT -ngld 99 --spec-type draft-dflash --spec-draft-n-max 15 --fit off
~~~

For the QAD trial use the Meta Q4_K target, 43 GPU layers and omit the final fit override. Tree mode sets SPEC_TREE_N=32 and SPEC_TREE_GROW=0.01,0.5,0.8. The 16K comparison includes the same 3-key retrieval in a separate table after the short screen.

The [SM86-only Strata fork](https://github.com/alesha-pro/Strata/tree/84fd12599a69a70150abb900c2189dd50ba0ccfb/engine/src/glimmer15) was compiled under WSL with CUDA 13.2.86, GCC 11.4 and CMake in Release mode. The upstream request and layout tests passed. A second build replaces only the input embedding allocation with mapped pinned host memory. Packing, vocabulary and all arithmetic are unchanged. The two SHA-256 digests are 83e1c1e36fcbd97ab71e885f3febf98a686805086ecede4953f8d635318d2815 and 091bbd60126e28b50ca99cf9eb8e2d67d524ab8ed8a3ba6113ec2ae54ed142d7. Only completed inference screens enter the results table.

~~~text
GLIMMER_PREFILL=128 GLIMMER_PROPOSAL=3 glimmer_runner MODEL_ROOT --serve-stdio --gpus 1 --capacity 4096
~~~

The [packed target](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B-INT4/tree/a40eef960bfbb0afd41ced4ba1fc168f46d968bf) and [assistant](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B-INT4-assistant/tree/1966a87abdb368b106ae19d1382667ecf6d0b928) match the twelve sizes and digests in the engine's source manifest. The test does not enable a control vector. The AtomicChat trials use their own integrated edit.


## Strata-Muse and turn termination

In [Strata PR 10562](https://github.com/Niko1221/Strata/pull/10562), standalone strata-muse loaded all 731 IQ4_XS tensors into 14.16 GiB on the GPU. Loading took 152.5 s over the WSL mount. The Q8 cache with 4,096 positions left 0.30 GiB free. All three original requests reached the output cap. The first generation already contained the expected answer and multiple end-of-turn markers. They were still scored as failures.

The pack declares end-of-text 200001 and end-of-turn 200008. The [original generation configuration](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B/blob/4bc2b4050e6e7ea0d989131dbe55d7eb5b1a72aa/generation_config.json) has both as stops. The loader in muse_impl.cuh takes the former, and muse_engine.cu checked only that value in both output loops. The lab variant first asserts both metadata values. With LAB_MUSE_EOT=1 it also accepts token 200008 in either output loop, preserving ignore_eos. This change only controls when serving ends. The model weights and grading stay unchanged.

~~~text
LAB_MUSE_EOT=1 strata-muse --model FILE --serve --max-context 4096 --chunk 128 --kv q8
~~~

Original executable SHA-256 58284b65142af59b48d1edf382b54e7a8311119562ebee5c6807ac68b967c0ff. Patched executable 265d3a334a18cb7435f328db600b2b4c2686b83c5addd83532961dc30ab7c7bd. The original IQ4_XS trial did not set the flag. Later Q3_K_M and IQ4_XS EOT trials use this repair. The Q3_K_M run with no draft used 12.73 GiB of weights and left 1.43 GiB free. For muse10562-q3-d15 append the following options to select Meta's BF16-selector assistant and stage the last eight FFN blocks using two scratch slots.

~~~text
--dflash META_Q4_K_ASSISTANT --draft-tokens 15 --tier-hot 44 --tier-slots 2
~~~

The [second Strata branch](https://github.com/Niko1221/Strata/pull/10460) reads both token IDs from the metadata. These builds are isolated from the installed Qwen engine.

The repaired Q3_K_M run with no draft returned the three expected answers. The first request stopped after 41 tokens. The two JSON calls took 130.28 and 132.21 s, with 149 and 174 input tokens reused. The last response reached 87 °C, triggering the temperature guard after the response. This run is excluded from recommendations. A complete answer is separate from thermal qualification.

With the staged FFN configuration the engine reported 11.32 GiB of target weights in VRAM, 1,441 MiB staged on the host and a 1,652.6 MiB draft with a host-mapped selector. It left 0.90 GiB free. Both placement and speculation changed, so the improvement from 316.47 to 80.29 s cannot be attributed to one parameter. The paired llama.cpp Windows Q3_K_M screen with a Q4_0 assistant took 4.21 s.

The separate Strata 10460 retry without a draft passed all three prompts. The first attempt to add the Q4_0 assistant reached the matrix check in load_selector_bf16 and failed there. The selector tables have shape [256, 202048, 1, 1] instead of [256, 202048]. The lab patch accepts a four-dimensional table only when both trailing dimensions are one, retaining rank, vocabulary, expected byte length and buffer bounds checks. No tensor bytes are changed on disk. The original binary has SHA-256 52216af25430629112a6d755a5839fe59b1fa2a50a3b851bee84e7b49ec26a07 and the repaired binary 60888f1994cb9844bc20746cdfaacb02d09816332ad9bb409fe670d886cd6bc3.


## Windows SM86 development builds

The b13571 release warned that its vector kernel for Q8_0 keys with Q4_0 values was missing during the internal agent screen and vision trials. In those cases the backend explicitly reported a conversion to FP16. The near-full context probes did not log this warning.

The native fa13571 build uses [8aa63a8](https://github.com/ggml-org/llama.cpp/tree/8aa63a8885b334d2cc8c20bff1e477d50f0ebc1c). The fa13578 label is local and identifies [58b4833](https://github.com/ggml-org/llama.cpp/tree/58b4833a34600790b5daa4ef51e6c165b496bd41). The latter includes [DFlash-2 copy elimination](https://github.com/ggml-org/llama.cpp/pull/35371) and six intervening commits. It is not a single-patch ablation. The [mapped KV change](https://github.com/ggml-org/llama.cpp/pull/34174) addresses sparse attention architectures. There is no evidence for applying its NVMe path to the dense Glimmer target.

Both use Windows x64, MSVC 19.44.35230, CMake 4.4.4 with Ninja, CUDA 13.5.37 and cuBLAS 13.10.0.20. The NVIDIA redistributables were verified against the [13.5.0 manifest](https://developer.download.nvidia.com/compute/cuda/redist/redistrib_13.5.0.json). Both builds share the same ggml-cuda.dll SHA-256 a194d394c0a964c74ef6d1aee4bcae292871277b5b7fd7e0dd96f5c287e44be8. Their binaries and hashes are stored separately. Compiler, runtime and build flags differ from the official release. Use the same model commands listed in Reproduction, substituting the specified build.

~~~text
cmake -G Ninja -B BUILD -S SOURCE -DCMAKE_BUILD_TYPE=Release -DGGML_CUDA=ON -DCMAKE_CUDA_ARCHITECTURES=86 -DCUDAToolkit_ROOT=CUDA_ROOT -DCMAKE_CUDA_COMPILER=CUDA_ROOT/bin/nvcc.exe -DLLAMA_BUILD_UI=OFF -DLLAMA_BUILD_TESTS=OFF -DLLAMA_BUILD_EXAMPLES=OFF -DLLAMA_CURL=OFF -DGGML_NATIVE=ON "-DGGML_CUDA_FA_QUANTS=q4_0-q4_0;q8_0-q8_0;f16-f16;bf16-bf16;f8_e4m3-f8_e4m3;q8_0-q4_0" -DCMAKE_CUDA_FLAGS=--threads=1
cmake --build BUILD --target llama-server -j 3
~~~


## Packed INT4 on this laptop

The original SM86 runner allocated 16,444,825,592 device bytes at 4K. The second build replaced only the input embedding allocation with a CUDA-mapped, page-locked host table of 693,428,736 bytes. It allocated 15,751,396,856 device bytes. The first request dropped from 12.17 to 1.82 seconds. The identical JSON request and repeat dropped from 1.09 and 1.01 to 0.48 and 0.44 seconds. Total board energy went from 966 to 257 J. Peak device-wide usage fell from 16,342 to 15,996 MiB. The two processes used different memory layouts under WDDM. These are single passes under high memory pressure, and they exclude the separate 74–77 seconds spent verifying weights.

Both runs produced 40, 108 and 108 tokens. They took 5, 8 and 8 speculative rounds. The native runner includes the first generated token in prefill time. Its decode count omits that first token. The corresponding 7.8, 13.375 and 13.375 tokens per round measure committed output, including corrections. No acceptance percentage is inferred without proposal counts. The first prompt reused zero tokens, then 149 and 174. The two stdio tests are unmodified INT4 behavior. They use the same rendered input as the other native probes.

The optional [Uncensored Strata package](https://huggingface.co/alesha-pro/Muse-Glimmer-1.5-30B-Uncensored-Strata/tree/1e3cad120af5eb8b54b021ffd9ad09233bb64f55) supplies the Meta target, assistant and a separate 1,360,256-byte control vector. SHA-256 of the vector is 9665431790c4797100c66a4c48a0e548ee8cb06e43db078e3841bfbdd9d165fe. The suffix INT4-U identifies its optional runtime preset. No GGUF target from AtomicChat is combined with this file. The base tokenizer and template come from the pinned Meta revision. The isolated HTTP wrapper uses the fork’s own tool parser and text template, adds a tokenizer endpoint and exposes the timing counters. Images are disabled in this wrapper.

~~~text
GLIMMER_PREFILL=128 GLIMMER_PROPOSAL=3 python glimmer_serve.py serve --model-dir MODEL_ROOT --runner MAPPED_RUNNER --gpus 1 --capacity 16384 --reasoning-effort low --host localhost --port PORT
~~~

Place the Meta tokenizer, tokenizer config and template in the packed-int4 subdirectory when using the upstream frontend. Only INT4-U adds the package's vector preset at scale 1.0, layers 1 through 51. The quality tasks measure ordinary model capabilities. They do not measure unrestricted behavior.

## Longer-context engine checks

The EXL3 3.0 bpw target and assistant with a 32K window, Q6 cache and 15 proposals completed all three short tasks in 7.04 s and all nine internal steps in 17.77 s. The peak was approximately 12,840 MiB. This makes it a candidate when memory headroom matters. The 4K result with seven proposals uses a different context size.

Turbo's 16K IQ3_S probe with the BF16-selector assistant took 26.15 s for retrieval and reversed retrieval, compared with 26.13 s with the W8 switch. Both answered both requests correctly. This difference is too small to rank the kernels. The 16K short screen used a fresh process in each case.

## SGLang GGUF loader

SGLang 1.0.1 in an isolated Linux environment used PyTorch 2.15.0+cu132. It warned that its tested wheel combination used CUDA 13.4. The original loader read a vocabulary dimension of one instead of 202,048. All 731 packed GGUF tensors had two singleton dimensions in the NumPy view. A separate loader copy, limited to this exact IQ3_S filename, checks for those dimensions, takes the two zero indices and restores one-dimensional vectors. It checks every packed byte count and explicitly checks the vocabulary dimension. The original 1 × 1 × 202048 × 2860 view became 202048 × 2860. SGLang reported 1,045 weight tensors after processing, 154.50 s to load and 2.31 GiB available. The loader SHA-256 changed from 4ae009f55cc406dafe4531e1f76e91961556eb418e8d6e498a84941c6f1b0b61 to 20d65f6ef6ac8d9e63b182763014565f3a818a5052b7b10f4070b07a5b257305 in the copy.

~~~text
python -m sglang.launch_server --model-path IQ3_S --tokenizer-path BASE --load-format gguf --quantization gguf --reasoning-parser muse --tool-call-parser muse --mem-fraction-static 0.88 --max-running-requests 1 --context-length 4096 --chunked-prefill-size 256 --attention-backend triton --disable-decode-cuda-graph --host localhost --port PORT
~~~

The patched loader completed all three short responses in 41.09 s, then all nine internal steps in 70.29 s and 7,944 GPU J. Capture of the prefill graph took 68.24 s and 1.08 GiB before requests. The first request included additional Triton compilation. The repeated 110-token JSON requests took 8.72 and 8.60 s. The auxiliary tokenizer endpoint returned HTTP 400 for the llama.cpp-style body. The streaming API reported token counts including reasoning. No per-phase timing was inferred from the missing counters.
