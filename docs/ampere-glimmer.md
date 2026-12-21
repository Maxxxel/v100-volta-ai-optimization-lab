# Ampere lab · Muse Glimmer 1.5 and Qwen4

21 Dec 2026 · Independent laptop track · **In progress**

One RTX 3080 Laptop (SM86, 16 GiB, Windows WDDM), Ryzen 9 5900HX (8 cores), 32 GiB DDR4-3200, two 1 TB SK hynix NVMe drives. Driver 621.47 reports CUDA 13.5. Desktop applications share memory. Stock power control. These observations stay outside the V100 ranking.

## Established benchmarks

The same seeded, greedy, low-effort OpenAI-compatible streaming client runs on each model. Only complete categories from established datasets enter this table. These are local results with a specified budget. No model-card result is attributed to a quantized file.

| Profile | BFCL v4 parallel_multiple | MMLU Global Facts | Mean of two categories |
|---|---:|---:|---:|
| Glimmer-official-a | 168/200 | 51/100 | 67.5% |
| Qwen4-budget-b | – | 63/100 | – |
| Qwen4-official-a | 175/200 | 46/100 | 66.75% |

Each complete category is weighted equally in the local mean. This is neither an official aggregate nor a full BFCL or MMLU score. Partial runs and internal tests are excluded.

| Run | Calls | s | TTFT / visible ms | Input / decode t/s | Tokens / reasoning | J per task | tok/J | Peak RAM / VRAM MiB | Draft | Limit / errors |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Glimmer-official-a bfcl (512) | 200 | 964.37 | 1742 / 2603 | 618.2 / 100.1 | 62743 / 11806 | 547.29 | 0.573 | 29268 / 14943 | 55341/108282 | 0 / 0 |
| Glimmer-official-a global_facts (192) | 100 | 331.27 | 388 / 2782 | 285.7 / 49.6 | 14906 / 14020 | 376.29 | 0.396 | 28450 / 14943 | 11275/51780 | 28 / 0 |
| Qwen4-budget-b global_facts (768) | 100 | 173.41 | 469 / 1221 | 228.8 / 162.0 | 20259 / 20063 | 178.76 | 1.133 | 20588 / 15783 | 10415/14283 | 4 / 0 |
| Qwen4-official-a bfcl (512) | 200 | 340.79 | 689 / 814 | 811.3 / 190.5 | 38038 / 5296 | 174.76 | 1.088 | 29303 / 16074 | 24179/26915 | 0 / 0 |
| Qwen4-official-a global_facts (192) | 100 | 123.85 | 445 / 882 | 251.7 / 156.8 | 12436 / 12315 | 125.72 | 0.989 | 30871 / 16072 | 6400/8800 | 41 / 0 |

[BFCL v4](https://github.com/ShishirPatil/gorilla/tree/6ea57973c7a6097fd7c5915698c54c17c5b1b6c8/berkeley-function-call-leaderboard/bfcl_eval) uses all 200 non-live parallel_multiple tasks in file order. One user request per task, native functions only, stop at 512 generated tokens. Python AST matching uses the pinned parallel checker with converted OpenAI function names and no tool execution. [MMLU](https://huggingface.co/datasets/cais/mmlu/tree/c30699e8356da336a370243923dbaf21066bb9fe/global_facts) uses all 100 Global Facts test items, zero-shot chat, single uppercase letter after trimming, 192 generated tokens in A. Only the final trimmed letter is scored. Length stops are reported separately, including a correct letter at the exact limit. A large number of length stops makes this a budget test.

Latency columns show medians to first nonempty streamed delta and first visible text or tool fragment. Times sum requests, excluding server startup. Token counts are server totals. Reasoning uses reported counts for Qwen, re-tokenized reasoning text for Glimmer. Remaining tokens may include markup or tools. GPU measurements cover the device, with polling intervals of approximately 80 ms. Single-slot reuse is possible. Concurrent background builds and file transfers may affect throughput.

Glimmer-official-a uses the same IQ3_S, Q4_0 and 15-token draft profile as Glimmer-i3-d15. Qwen4-official-a repeats the local 96K reference. Both run one main model at a time.

Numbers in parentheses are output token limits. The B series repeats Global Facts at 768 tokens. The original BFCL sample is counted only once.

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
| exl-plain | 3 | 25.74 | 9821 | 120.1 | 21.8 | 1788.5 | 0.145 | 12081 | 18724 | – |
| i3-b1024 | 3 | 4.66 | 2046 | 589.7 | 111.1 | 469.2 | 0.554 | 15595 | 30152 | 229/420 |
| i3-d3 | 3 | 7.81 | 2080 | 576.7 | 47.6 | 836.9 | 0.311 | 15237 | 29462 | 189/207 |
| i3-d7 | 3 | 5.44 | 2123 | 569.0 | 86.0 | 555.9 | 0.468 | 15245 | 29516 | 216/287 |
| i3-f16-old | 3 | 4.86 | 2227 | 559.9 | 108.2 | 480.3 | 0.541 | 15247 | 28785 | 229/420 |
| i3-no-fa | 3 | 5.22 | 2567 | 487.8 | 107.0 | 513.9 | 0.506 | 15387 | 30650 | 229/420 |
| i3-off | 3 | 14.51 | 2056 | 594.2 | 21.3 | 1611.2 | 0.161 | 13479 | 28245 | – |
| i3-q4 | 3 | 4.44 | 2114 | 576.1 | 127.1 | 446.9 | 0.584 | 15121 | 29369 | 234/360 |
| i3-q8-16 | 3 | 4.73 | 2112 | 570.3 | 110.7 | 465.3 | 0.559 | 15251 | 30525 | 229/420 |
| i3-q8 | 3 | 4.78 | 2117 | 569.9 | 110.0 | 480.0 | 0.542 | 15169 | 29389 | 229/420 |
| i3-ref | 3 | 4.74 | 2117 | 574.1 | 110.9 | 479.5 | 0.542 | 15247 | 29533 | 229/420 |
| i3-ub128 | 3 | 4.85 | 2221 | 547.9 | 111.1 | 491.4 | 0.529 | 15139 | 29496 | 229/420 |
| i3-ub512 | 3 | 4.69 | 2067 | 586.5 | 110.4 | 472.6 | 0.55 | 15505 | 29559 | 229/420 |
| p3-h4k | 3 | 5.5 | 2790 | 464.6 | 102.8 | 514.5 | 0.505 | 15180 | 32145 | 229/420 |
| p3-head-only | 3 | 11.75 | 2938 | 492.5 | 29.2 | 821.7 | 0.316 | 15222 | 32287 | 229/420 |
| p3-iq2 | 3 | 5.01 | 2208 | 572.9 | 98.0 | 500.8 | 0.515 | 12385 | 24798 | 229/390 |
| p4-q8draft | 3 | 9.99 | 3062 | 365.9 | 41.5 | 751.3 | 0.346 | 15661 | 29083 | 228/435 |
| p4-qkdraft | 3 | 4.48 | 2134 | 569.4 | 126.4 | 454.0 | 0.575 | 15129 | 28040 | 234/360 |
| Qwen4-official-a | 3 | 2.77 | 988 | 1445.0 | 195.8 | 237.3 | 1.239 | 16060 | 20302 | 184/209 |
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

- **exl-plain** `{"ctx": 4096, "d": 0, "engine": "exl"}`
- **i3-b1024** `{"b": 1024, "d": 15, "m": "-IQ3_S", "ub": 512}`
- **i3-d3** `{"d": 3, "m": "-IQ3_S"}`
- **i3-d7** `{"d": 7, "m": "-IQ3_S"}`
- **i3-f16-old** `{"d": 15, "engine": "b13565", "m": "-IQ3_S"}`
- **i3-no-fa** `{"d": 15, "fa": "off", "m": "-IQ3_S"}`
- **i3-off** `{"d": 0, "m": "-IQ3_S"}`
- **i3-q4** `{"d": 15, "k": "q4_0", "m": "-IQ3_S", "v": "q4_0"}`
- **i3-q8-16** `{"ctx": 16384, "d": 15, "k": "q8_0", "m": "-IQ3_S", "v": "q8_0"}`
- **i3-q8** `{"d": 15, "k": "q8_0", "m": "-IQ3_S", "v": "q8_0"}`
- **i3-ref** `{"d": 15, "m": "-IQ3_S"}`
- **i3-ub128** `{"d": 15, "m": "-IQ3_S", "ub": 128}`
- **i3-ub512** `{"d": 15, "m": "-IQ3_S", "ub": 512}`
- **p3-h4k** `{"ctx": 4096, "d": 15, "m": "-IQ3_S"}`
- **p3-head-only** `{"d": 15, "extra": ["-ot", "^output\\.weight$=CPU"], "m": "-IQ3_S"}`
- **p3-iq2** `{"d": 15, "m": "-IQ2_M"}`
- **p4-q8draft** `{"ctx": 8192, "d": 15, "draft": "dflash-Muse-Glimmer-1.5-30B-Q8_0", "m": "-IQ3_S", "reserve": 4050}`
- **p4-qkdraft** `{"ctx": 8192, "d": 15, "draft": "dflash-Muse-Glimmer-1.5-30B-INT4-Q4_K", "k": "q8_0", "m": "-IQ3_S", "reserve": 2370, "v": "q4_0"}`
- **Qwen4-official-a** `{"m": "qwen", "sets": {"bfcl": 200, "global_facts": 100}}`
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
- Muse-Glimmer-1.5-30B-Uncensored-IQ3_S.gguf · 12524102336 bytes · 941fd0ab6ac8eb3ba01f5be1a962608163010f981213f29bc9c7e9c0c834f388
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

oc-i3-b used IQ3_S at 32K with Q8_0 keys, Q4_0 values and DFlash-2 Q4_0 at 15. The worker used an hour deadline, six steps and a 1,300-token per-step budget. The clock advanced between scheduled stages. This is a process restart test, not a laptop reboot.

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
