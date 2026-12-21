# Ampere lab · Muse Glimmer 1.5 and Qwen4

21 Dec 2026 · Independent laptop track · **In progress**

One RTX 3080 Laptop (SM86, 16 GiB, Windows WDDM), Ryzen 9 5900HX (8 cores), 32 GiB DDR4-3200, two 1 TB SK hynix NVMe drives. Driver 621.47 reports CUDA 13.5. Desktop applications share memory. Stock power control. These observations stay outside the V100 ranking.

## Established benchmarks

No completed local qualification yet. The [Meta model card](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B#benchmarks) covers a different checkpoint and reasoning profile. Its scores are excluded.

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

| Run | Checks | s | First TTFT ms | Input t/s | Decode t/s | GPU J | tok/J | VRAM MiB | RAM MiB | Draft |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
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
| w2-cpu16 | 3 | 4.74 | 2124 | 571.2 | 110.6 | 482.4 | 0.539 | 15273 | 29142 | 229/420 |
| w2-cpu4 | 3 | 4.74 | 2100 | 572.7 | 111.0 | 478.3 | 0.544 | 15273 | 28957 | 229/420 |
| w2-dio | 3 | 4.72 | 2098 | 581.4 | 110.8 | 477.9 | 0.544 | 15273 | 17333 | 229/420 |
| w2-k8v4 | 3 | 4.82 | 2249 | 565.3 | 108.9 | 478.0 | 0.546 | 15171 | 29293 | 231/405 |
| w2-lock | 3 | 4.78 | 2165 | 578.0 | 108.9 | 479.0 | 0.543 | 15273 | 30712 | 229/420 |
| w2-ram | 3 | 4.72 | 2106 | 574.8 | 110.7 | 475.5 | 0.547 | 15273 | 17674 | 229/420 |
| w2-rco | 3 | 4.75 | 2221 | 565.7 | 110.0 | 466.7 | 0.544 | 13617 | 28415 | 225/390 |

## Reproduction

llama.cpp [b13571](https://github.com/ggml-org/llama.cpp/releases/tag/b13571), 8aa63a888, or b13565, 223a76a1f, where indicated. Windows CUDA 13.5 x64, Clang 22.1.8. The earlier baseline without DFlash used default log verbosity. The remaining Glimmer screens used level 4. File names and hashes are pinned by the HF revision.

~~~text
llama-server -m MODEL --alias Glimmer15 --host localhost --port 9932 --no-webui --no-agent --offline -np 1 -c 8192 -b 512 -ub 256 -t 8 -tb 8 --jinja --reasoning-effort low --cache-ram 0 --fit on --fit-target 1152 -fa on -ctk f16 -ctv f16 --cors-origins http://localhost:9932 -lv 4
~~~

For d > 0 append `--spec-type draft-dflash2 --spec-draft-model DRAFT --spec-draft-n-max d --spec-draft-ngl 99`. The first Glimmer pair uses IQ3_S with d=0 and d=15. In the overrides below m is a filename suffix, ctx is context, k/v are cache types, cache is host cache MiB, cpu selects logical processors, extra appends arguments and env changes the process environment. An environment setting alone cannot confirm a kernel change.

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
- **w2-cpu16** `{"d": 15, "m": "-IQ3_S", "t": 16, "tb": 16}`
- **w2-cpu4** `{"d": 15, "m": "-IQ3_S", "t": 4, "tb": 4}`
- **w2-dio** `{"d": 15, "extra": ["--load-mode", "dio"], "m": "-IQ3_S"}`
- **w2-k8v4** `{"d": 15, "k": "q8_0", "m": "-IQ3_S", "v": "q4_0"}`
- **w2-lock** `{"d": 15, "extra": ["--load-mode", "mmap+mlock"], "m": "-IQ3_S"}`
- **w2-ram** `{"d": 15, "extra": ["--load-mode", "none"], "m": "-IQ3_S"}`
- **w2-rco** `{"d": 15, "m": "-IQ3_S_RCO"}`

Qwen4-35B-A3B Uncensored SC117 IQ2_S 96K, local Strata 0.1.81 fb649f5f43bb CUDA 13.0. Prefill 4096, KV int8, automatic expert cache, 768 MiB reserve, prompt cache interval 4096, IQ4_NL ngram, MTP depth 3. Local expert profile and snapshot remain private.

## Weights

[AtomicChat Uncensored](https://huggingface.co/AtomicChat/Muse-Glimmer-1.5-30B-Uncensored-GGUF/tree/f20fac75066605b274f66f86defa22bc4533fe5f). No additional adapter. Source order and hashes are independent of inference measurements.

- Muse-Glimmer-1.5-30B-Uncensored-IQ3_S.gguf · 12524102336 bytes · 941fd0ab6ac8eb3ba01f5be1a962608163010f981213f29bc9c7e9c0c834f388
- Muse-Glimmer-1.5-30B-Uncensored-RCO-10650M-IQ3_S_RCO.gguf · 10649952448 bytes · 4f6695bf45e374ca2115ba8c8c2989314474f6d72f16bd2af273a53f2ddf69f8
- dflash-Muse-Glimmer-1.5-30B-Q4_0.gguf · 1573620736 bytes · ade49be1cfe1eb9c697431ebd0c86533529207ce19bebc8b98d1ecabe755611a

## Exceptions

The first no-mmap probe failed at argument parsing. Build b13571 uses --load-mode none. Only completed screens appear above. [Earlier Volta controls](matrix.md) motivated microbatch, prefix, draft and power checks. NVML reports unsupported power management on this laptop. No voltage changes were made.
