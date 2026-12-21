#!/usr/bin/env python3
"""Analyse the Zero-Text vs Text-Control pilot (Listening Accuracy and Response Time).

Input : one or more CSV files downloaded from the app's ?research panel.
Output: tables (Markdown + CSV), charts (PNG) and a draft Results section,
        written to the output folder (default: analysis/output).

Usage (from the project folder):
    python analysis/analyze_pilot.py path/to/gll_results_*.csv
    python analysis/analyze_pilot.py exports/*.csv --out analysis/output --max-rt 15000

Needs only numpy and matplotlib (no pandas / scipy).

How the numbers are made
------------------------
* Unit of analysis = the PARTICIPANT (not the trial), so one very long
  participant cannot dominate. Each participant is counted once, using
  their FIRST session that has enough listening trials (--all-sessions
  pools every session instead).
* Listening Accuracy (%) = correct listening trials / all listening trials.
  Chance is 50 % (two answers to choose from).
* One language per analysis: 'en' is the main app (match the sound),
  'nan' is pilot.html (Hokkien: hear the word, pick the picture).
* Response Time (ms) = mean time from the prompt to the answer, over the
  participant's CORRECT trials only (a wrong answer is often a guess, so
  its time says little about processing). Trials slower than --max-rt ms
  (default 15000) are treated as interruptions and left out of RT only.
* Group comparison: difference in means, Cohen's d, a Welch t statistic and
  a two-sided permutation test (no normality assumption, suits small
  groups), plus a bootstrap 95 % confidence interval of each mean.
"""

import argparse
import csv
import glob
import math
import os
import sys
from collections import defaultdict
from datetime import datetime

import numpy as np

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402

CONDITIONS = ["zero-text", "text-control"]
LABELS = {"zero-text": "Zero-Text", "text-control": "Text-Control"}
COLORS = {"zero-text": "#2A85A8", "text-control": "#C86D51"}  # project teal / terracotta
CHANCE = 50.0
N_PERM = 20000
N_BOOT = 10000


# ---------------------------------------------------------------- loading
def read_rows(paths):
    rows, seen = [], set()
    for path in paths:
        with open(path, newline="", encoding="utf-8-sig") as handle:
            for row in csv.DictReader(handle):
                key = (row.get("session_id"), row.get("measure"), row.get("number"))
                if key in seen:  # the same export loaded twice
                    continue
                seen.add(key)
                rows.append(row)
    return rows


def parse_listening(rows, warnings):
    """-> {session_id: {'participant', 'condition', 'started', 'trials': [(correct, rt_ms)]}}"""
    sessions = {}
    for row in rows:
        if row.get("measure") != "listening":
            continue
        pid = (row.get("participant_id") or "").strip()
        if not pid:
            warnings.append("Skipped listening rows with no participant code "
                            "(open the app with ?participant=p01 so rows can be told apart).")
            continue
        try:
            rt = float(row["latency_ms"])
        except (TypeError, ValueError):
            continue
        correct = str(row.get("correct", "")).strip().lower() == "true"
        sid = row["session_id"]
        session = sessions.setdefault(sid, {
            "participant": pid,
            "condition": (row.get("condition") or "").strip(),
            "language": (row.get("language") or "").strip() or "en",
            "started": row.get("session_started_at", ""),
            "trials": [],
        })
        session["trials"].append((correct, rt))
    return sessions


def per_participant(sessions, min_trials, max_rt, all_sessions, warnings):
    by_participant = defaultdict(list)
    for session in sessions.values():
        by_participant[session["participant"]].append(session)

    table = []
    for pid, items in sorted(by_participant.items()):
        items.sort(key=lambda s: s["started"])
        usable = [s for s in items if len(s["trials"]) >= min_trials]
        if not usable:
            warnings.append(f"{pid}: no session with at least {min_trials} listening trials; excluded.")
            continue
        if len({s["condition"] for s in usable}) > 1:
            warnings.append(f"{pid}: used BOTH conditions ({', '.join(sorted({s['condition'] for s in usable}))}). "
                            "Each participant should only do one; using the first session's condition.")
        chosen = usable if all_sessions else usable[:1]
        if not all_sessions and len(usable) > 1:
            warnings.append(f"{pid}: {len(usable)} sessions found; only the first one is used "
                            "(--all-sessions pools them).")
        condition = chosen[0]["condition"]
        if condition not in CONDITIONS:
            warnings.append(f"{pid}: unknown condition '{condition}'; excluded.")
            continue
        trials = [t for s in chosen for t in s["trials"]]
        n_correct = sum(1 for ok, _ in trials if ok)
        kept = [rt for ok, rt in trials if ok and rt <= max_rt]
        table.append({
            "participant": pid,
            "condition": condition,
            "n_trials": len(trials),
            "n_correct": n_correct,
            "accuracy": 100.0 * n_correct / len(trials),
            "rt_mean": float(np.mean(kept)) if kept else float("nan"),
            "rt_median": float(np.median(kept)) if kept else float("nan"),
            "rt_trials": len(kept),
            "rt_dropped": sum(1 for ok, rt in trials if ok and rt > max_rt),
        })
    return table


# ------------------------------------------------------------- statistics
def describe(values):
    v = np.array([x for x in values if not math.isnan(x)], dtype=float)
    if len(v) == 0:
        return dict(n=0, mean=float("nan"), sd=float("nan"), median=float("nan"),
                    min=float("nan"), max=float("nan"), ci_lo=float("nan"), ci_hi=float("nan"))
    rng = np.random.default_rng(1)
    boot = rng.choice(v, size=(N_BOOT, len(v)), replace=True).mean(axis=1) if len(v) > 1 else v
    return dict(n=len(v), mean=v.mean(), sd=v.std(ddof=1) if len(v) > 1 else float("nan"),
                median=float(np.median(v)), min=v.min(), max=v.max(),
                ci_lo=float(np.percentile(boot, 2.5)), ci_hi=float(np.percentile(boot, 97.5)))


def compare(a, b):
    """a = zero-text values, b = text-control values. Returns stats for a - b."""
    a = np.array([x for x in a if not math.isnan(x)], dtype=float)
    b = np.array([x for x in b if not math.isnan(x)], dtype=float)
    out = dict(n_a=len(a), n_b=len(b), diff=float("nan"), d=float("nan"),
               t=float("nan"), df=float("nan"), p_perm=float("nan"),
               ci_lo=float("nan"), ci_hi=float("nan"))
    if len(a) < 2 or len(b) < 2:
        return out
    diff = a.mean() - b.mean()
    va, vb = a.var(ddof=1), b.var(ddof=1)
    pooled = math.sqrt(((len(a) - 1) * va + (len(b) - 1) * vb) / (len(a) + len(b) - 2))
    se = math.sqrt(va / len(a) + vb / len(b))
    out["diff"] = diff
    out["d"] = diff / pooled if pooled > 0 else float("nan")
    if se > 0:
        out["t"] = diff / se
        out["df"] = (va / len(a) + vb / len(b)) ** 2 / (
            (va / len(a)) ** 2 / (len(a) - 1) + (vb / len(b)) ** 2 / (len(b) - 1))
    rng = np.random.default_rng(2)
    pooled_values = np.concatenate([a, b])
    count = 0
    for _ in range(N_PERM):
        rng.shuffle(pooled_values)
        if abs(pooled_values[:len(a)].mean() - pooled_values[len(a):].mean()) >= abs(diff) - 1e-12:
            count += 1
    out["p_perm"] = (count + 1) / (N_PERM + 1)
    # Bootstrap 95 % CI of the difference in group means.
    rng = np.random.default_rng(4)
    boots = (rng.choice(a, size=(N_BOOT, len(a)), replace=True).mean(axis=1)
             - rng.choice(b, size=(N_BOOT, len(b)), replace=True).mean(axis=1))
    out["ci_lo"], out["ci_hi"] = float(np.percentile(boots, 2.5)), float(np.percentile(boots, 97.5))
    return out


# ---------------------------------------------------------------- output
def fmt(x, digits=1):
    return "–" if x is None or (isinstance(x, float) and math.isnan(x)) else f"{x:.{digits}f}"


def fmt_p(p):
    if p is None or math.isnan(p):
        return "–"
    return "< .001" if p < 0.001 else f"{p:.3f}".lstrip("0")


def make_tables(table, stats, tests, args):
    lines = []
    n = {c: sum(1 for r in table if r["condition"] == c) for c in CONDITIONS}
    lines += ["**Table 1. Participants and listening questions**", "",
              "| Condition | Participants | Listening questions each | Questions in total |",
              "|---|---:|---:|---:|"]
    for c in CONDITIONS:
        rows = [r for r in table if r["condition"] == c]
        per = sorted({r["n_trials"] for r in rows})
        lines.append(f"| {LABELS[c]} | {n[c]} | {', '.join(map(str, per)) or '–'} | "
                     f"{sum(r['n_trials'] for r in rows)} |")

    lines += ["", "**Table 2. Listening Accuracy and Response Time by condition** "
              "(one value per participant; mean, SD, median and bootstrap 95 % CI of the mean)", "",
              "| Measure | Condition | n | Mean | SD | Median | 95 % CI of mean |",
              "|---|---|---:|---:|---:|---:|---|"]
    for measure, label, digits in (("accuracy", "Listening Accuracy (%)", 1), ("rt_mean", "Response Time (ms)", 0)):
        for c in CONDITIONS:
            s = stats[(measure, c)]
            lines.append(f"| {label} | {LABELS[c]} | {s['n']} | {fmt(s['mean'], digits)} | {fmt(s['sd'], digits)} | "
                         f"{fmt(s['median'], digits)} | {fmt(s['ci_lo'], digits)} to {fmt(s['ci_hi'], digits)} |")

    lines += ["", "**Table 3. Zero-Text compared with Text-Control** "
              "(difference = Zero-Text − Text-Control; permutation test, two-sided)", "",
              "| Measure | Difference | 95 % CI of difference | Cohen's d | Welch t (df) | p |",
              "|---|---:|---|---:|---|---:|"]
    for measure, label, digits in (("accuracy", "Listening Accuracy (percentage points)", 1),
                                   ("rt_mean", "Response Time (ms)", 0)):
        t = tests[measure]
        tdf = f"{fmt(t['t'], 2)} ({fmt(t['df'], 1)})" if not math.isnan(t["t"]) else "–"
        lines.append(f"| {label} | {fmt(t['diff'], digits)} | {fmt(t['ci_lo'], digits)} to {fmt(t['ci_hi'], digits)} | "
                     f"{fmt(t['d'], 2)} | {tdf} | {fmt_p(t['p_perm'])} |")

    lines += ["", "**Table 4. Individual results**", "",
              "| Participant | Condition | Correct / questions | Accuracy (%) | Mean RT, correct answers (ms) |",
              "|---|---|---:|---:|---:|"]
    for r in sorted(table, key=lambda r: (r["condition"], r["participant"])):
        lines.append(f"| {r['participant']} | {LABELS[r['condition']]} | {r['n_correct']} / {r['n_trials']} | "
                     f"{fmt(r['accuracy'], 1)} | {fmt(r['rt_mean'], 0)} |")
    return "\n".join(lines) + "\n"


def plot_measure(table, measure, ylabel, title, path, chance=None):
    fig, ax = plt.subplots(figsize=(5.2, 4.4), dpi=200)
    rng = np.random.default_rng(3)
    for i, c in enumerate(CONDITIONS):
        vals = np.array([r[measure] for r in table if r["condition"] == c and not math.isnan(r[measure])])
        if len(vals) == 0:
            continue
        s = describe(vals)
        ax.bar(i, s["mean"], width=0.55, color=COLORS[c], alpha=0.35, edgecolor=COLORS[c], linewidth=1.5)
        if len(vals) > 1:
            ax.errorbar(i, s["mean"], yerr=[[s["mean"] - s["ci_lo"]], [s["ci_hi"] - s["mean"]]],
                        color="#222", capsize=6, linewidth=1.6)
        ax.scatter(i + rng.uniform(-0.12, 0.12, len(vals)), vals, s=34, color=COLORS[c],
                   edgecolor="white", linewidth=0.8, zorder=3)
        ax.text(i, ax.get_ylim()[0], f"n = {len(vals)}", ha="center", va="bottom", fontsize=9, color="#444")
    if chance is not None:
        ax.axhline(chance, color="#777", linestyle="--", linewidth=1)
        ax.text(1.42, chance, "chance", va="bottom", ha="right", fontsize=8, color="#777")
    ax.set_xticks(range(len(CONDITIONS)))
    ax.set_xticklabels([LABELS[c] for c in CONDITIONS])
    ax.set_xlim(-0.6, 1.6)
    ax.set_ylabel(ylabel)
    ax.set_title(title, fontsize=11)
    if chance is not None:
        ax.set_ylim(0, 105)
    for side in ("top", "right"):
        ax.spines[side].set_visible(False)
    fig.text(0.5, 0.005, "Bars: group mean · whiskers: bootstrap 95 % CI · dots: individual participants",
             ha="center", fontsize=7, color="#555")
    fig.tight_layout(rect=(0, 0.03, 1, 1))
    fig.savefig(path)
    plt.close(fig)


def plot_scatter(table, path):
    fig, ax = plt.subplots(figsize=(5.2, 4.4), dpi=200)
    for c in CONDITIONS:
        pts = [(r["rt_mean"], r["accuracy"]) for r in table
               if r["condition"] == c and not math.isnan(r["rt_mean"])]
        if pts:
            ax.scatter(*zip(*pts), s=46, color=COLORS[c], edgecolor="white", linewidth=0.8, label=LABELS[c])
    ax.axhline(CHANCE, color="#777", linestyle="--", linewidth=1)
    ax.set_xlabel("Response Time on correct answers (ms)")
    ax.set_ylabel("Listening Accuracy (%)")
    ax.set_title("Accuracy against speed, one dot per participant", fontsize=11)
    ax.set_ylim(0, 105)
    ax.legend(frameon=False)
    for side in ("top", "right"):
        ax.spines[side].set_visible(False)
    fig.tight_layout()
    fig.savefig(path)
    plt.close(fig)


def direction(diff, unit, higher="higher", lower="lower"):
    return f"{higher if diff > 0 else lower} in Zero-Text by {abs(diff):.{0 if unit == 'ms' else 1}f} {unit}"


# What each study did, for the draft text.
TASKS = {
    "en": {
        "participants": (
            "Both groups completed the same lesson and the same listening assessment (hear a sound, then "
            "choose the same sound from two); the only difference was that the Text-Control group also saw the "
            "written word under each picture and the written sentence in the story, while the Zero-Text group "
            "saw pictures and heard sound only (Table 1)."),
        "limitations": [
            "- The test words (cat, dog, walk, jump, tree) are English, and the participants already know them. "
            "A second, unfamiliar language is needed for a fair test of the zero-text claim.",
            "- The listening assessment asks listeners to match two sounds, so it measures hearing the "
            "difference, not knowing what the word means.",
        ],
    },
    "nan": {
        "participants": (
            "Both groups learned six Taiwanese Hokkien words (three pairs that differ mainly in tone) from "
            "pictures and native-speaker recordings, then heard each word twice and chose between its picture "
            "and the picture of its sound-alike (12 questions). The only difference was that the Text-Control "
            "group also saw the word written in Tâi-lô romanisation while learning; the Zero-Text group saw "
            "pictures and heard sound only (Table 1)."),
        "limitations": [
            "- Each question contrasts two near-identical words, so the task measures whether listeners "
            "linked a tone difference to a meaning; it does not measure vocabulary learning in general.",
            "- {KNOWLEDGE}",
            "- Pictures were emoji. Recordings come from the Taiwan Ministry of Education dictionary "
            "(CC BY-ND 3.0 TW) and may not all be by the same speaker.",
        ],
    },
}


def draft_results(table, stats, tests, args, warnings, trials_pooled):
    n = {c: sum(1 for r in table if r["condition"] == c) for c in CONDITIONS}
    acc_z, acc_t = stats[("accuracy", "zero-text")], stats[("accuracy", "text-control")]
    rt_z, rt_t = stats[("rt_mean", "zero-text")], stats[("rt_mean", "text-control")]
    ta, tr = tests["accuracy"], tests["rt_mean"]
    task = TASKS.get(args.language, TASKS["en"])

    def sentence(test, name, unit, higher_good):
        if math.isnan(test["p_perm"]):
            return f"There were too few participants in one group to compare {name}."
        sig = test["p_perm"] < 0.05
        move = direction(test["diff"], unit)
        stat = f"(d = {test['d']:.2f}, permutation p = {fmt_p(test['p_perm'])})"
        if sig:
            return f"{name} was {move} {stat}."
        return (f"{name} did not differ reliably between the conditions; it was {move} {stat}, "
                "a difference that a group this small cannot distinguish from chance variation.")

    lines = [
        "## Results", "",
        "> DRAFT generated by `analysis/analyze_pilot.py`. Check every number against Tables 1–4, "
        "then edit the wording to match the study.", "",
        "### Participants", "",
        f"{sum(n.values())} classmates took part in the pilot: {n['zero-text']} in the Zero-Text condition and "
        f"{n['text-control']} in the Text-Control condition. " + task["participants"], "",
        "### Listening Accuracy", "",
        f"Mean Listening Accuracy was {fmt(acc_z['mean'])}% (SD = {fmt(acc_z['sd'])}) in the Zero-Text group and "
        f"{fmt(acc_t['mean'])}% (SD = {fmt(acc_t['sd'])}) in the Text-Control group (Table 2, Figure 1). "
        f"Chance performance on this two-choice task is {CHANCE:.0f}%. "
        + sentence(ta, "Accuracy", "percentage points", True), "",
        "### Response Time", "",
        f"On correct answers, mean Response Time was {fmt(rt_z['mean'], 0)} ms (SD = {fmt(rt_z['sd'], 0)}) in the "
        f"Zero-Text group and {fmt(rt_t['mean'], 0)} ms (SD = {fmt(rt_t['sd'], 0)}) in the Text-Control group "
        "(Table 2, Figure 2). " + sentence(tr, "Response Time", "ms", False), "",
        "### Summary", "",
        f"With {sum(n.values())} participants, this pilot can show a direction of effect but cannot confirm one: "
        "confidence intervals are wide (Table 2) and each participant answered only "
        f"{', '.join(sorted({str(r['n_trials']) for r in table})) or '–'} listening questions, so accuracy can only take "
        "a few values. The pilot's main use is to check that the procedure and measures work and to estimate the "
        f"effect size (d = {fmt(ta['d'], 2)} for accuracy, d = {fmt(tr['d'], 2)} for response time) needed to plan "
        "a larger study.", "",
        "### Limitations to report", "",
        *[line.replace("{KNOWLEDGE}", args.knowledge_note or
                       "[State whether any participant knew Hokkien, Mandarin or another tonal language.]")
          for line in task["limitations"]],
        "- Small, non-random sample of classmates; no pre-test of listening ability.",
        f"- Response Time uses correct answers only; answers slower than {args.max_rt:.0f} ms were left out of the "
        "Response Time figures.",
        "",
    ]
    if warnings:
        lines += ["### Data notes (delete before submitting)", ""] + [f"- {w}" for w in dict.fromkeys(warnings)] + [""]
    return "\n".join(lines)


# ------------------------------------------------------------ paper output
# Paper-ready files in <out>/paper/: IEEE-sized figures (PNG + vector PDF),
# and results_paper.md (Results text, Table I, figure captions). Every number
# is written from the data, so nothing has to be typed by hand.
MINUS = "\u2212"


def signed(x, digits=1):
    return (MINUS if x < 0 else "") + f"{abs(x):.{digits}f}"


def paper_style():
    plt.rcParams.update({
        "font.family": "serif",
        "font.serif": ["Times New Roman", "Liberation Serif", "DejaVu Serif"],
        "font.size": 8, "axes.labelsize": 8, "xtick.labelsize": 8, "ytick.labelsize": 7.5,
        "axes.linewidth": 0.6, "xtick.major.width": 0.6, "ytick.major.width": 0.6,
        "pdf.fonttype": 42,
    })


MARKERS = {"zero-text": "o", "text-control": "s"}
HATCH = {"zero-text": None, "text-control": "////"}


def draw_panel(ax, table, measure, ylabel, chance=None, ymax=None):
    """Bars = group mean, whiskers = bootstrap 95 % CI, dots = participants.
    Hatching and marker shape differ, so the groups also read in black and white."""
    rng = np.random.default_rng(3)
    for i, c in enumerate(CONDITIONS):
        vals = np.array([r[measure] for r in table if r["condition"] == c and not math.isnan(r[measure])])
        if len(vals) == 0:
            continue
        s = describe(vals)
        ax.bar(i, s["mean"], width=0.55, color=COLORS[c], alpha=0.28, edgecolor=COLORS[c],
               linewidth=0.8, hatch=HATCH[c])
        if len(vals) > 1:
            ax.errorbar(i, s["mean"], yerr=[[s["mean"] - s["ci_lo"]], [s["ci_hi"] - s["mean"]]],
                        color="black", capsize=3, linewidth=0.8, capthick=0.8, zorder=4)
        ax.scatter(i + rng.uniform(-0.13, 0.13, len(vals)), vals, s=13, marker=MARKERS[c],
                   color=COLORS[c], edgecolor="black", linewidth=0.5, zorder=5)
    if chance is not None:
        ax.axhline(chance, color="#555", linestyle="--", linewidth=0.7)
        ax.text(1.55, chance + 1.5, "chance", ha="right", va="bottom", fontsize=7, color="#444")
    counts = [sum(1 for r in table if r["condition"] == c) for c in CONDITIONS]
    ax.set_xticks(range(len(CONDITIONS)))
    ax.set_xticklabels([f"{LABELS[c]}\n(n = {k})" for c, k in zip(CONDITIONS, counts)])
    ax.set_xlim(-0.6, 1.6)
    ax.set_ylabel(ylabel)
    if ymax:
        ax.set_ylim(0, ymax)
    for side in ("top", "right"):
        ax.spines[side].set_visible(False)


def save_figure(fig, path_no_ext):
    fig.savefig(path_no_ext + ".png", dpi=300)
    fig.savefig(path_no_ext + ".pdf")
    plt.close(fig)


def make_paper_figures(table, folder):
    paper_style()
    rt_top = max([r["rt_mean"] for r in table if not math.isnan(r["rt_mean"])] or [1000]) * 1.12
    acc = dict(measure="accuracy", ylabel="Listening Accuracy (%)", chance=CHANCE, ymax=105)
    rt = dict(measure="rt_mean", ylabel="Response Time, correct answers (ms)", ymax=rt_top)

    for name, spec in (("fig_accuracy", acc), ("fig_response_time", rt)):
        fig, ax = plt.subplots(figsize=(3.45, 2.6))
        draw_panel(ax, table, **spec)
        fig.tight_layout(pad=0.4)
        save_figure(fig, os.path.join(folder, name))

    fig, axes = plt.subplots(1, 2, figsize=(7.0, 2.6))
    for ax, spec, tag in zip(axes, (acc, rt), ("(a)", "(b)")):
        draw_panel(ax, table, **spec)
        ax.text(-0.02, 1.0, tag, transform=ax.transAxes, ha="right", va="bottom", fontsize=8)
    fig.tight_layout(pad=0.4, w_pad=2.0)
    save_figure(fig, os.path.join(folder, "fig_results_two_panel"))


def contrast(test, better_is_higher, unit, digits):
    """One sentence about a group difference (Zero-Text minus Text-Control)."""
    diff = test["diff"]
    if math.isnan(diff):
        return "There were too few participants in a group to compare them."
    zero_better = (diff > 0) == better_is_higher
    who = "Zero-Text" if zero_better else "Text-Control"
    reliable = test["p_perm"] < 0.05
    stats = (f"Zero-Text {MINUS} Text-Control = {signed(diff, digits)} {unit}; d = {signed(test['d'], 2)}, "
             f"95% CI [{signed(test['ci_lo'], digits)}, {signed(test['ci_hi'], digits)}], "
             f"permutation p = {fmt_p(test['p_perm'])}")
    return (f"The difference ({stats}) favoured {who} and was "
            + ("reliable." if reliable else "not reliable."))


def make_paper_text(table, stats, tests, args):
    n = {c: sum(1 for r in table if r["condition"] == c) for c in CONDITIONS}
    az, at = stats[("accuracy", "zero-text")], stats[("accuracy", "text-control")]
    rz, rt_ = stats[("rt_mean", "zero-text")], stats[("rt_mean", "text-control")]
    ta, tr = tests["accuracy"], tests["rt_mean"]
    task = TASKS.get(args.language, TASKS["en"])
    per = sorted({r["n_trials"] for r in table})
    questions = str(per[0]) if len(per) == 1 else f"{per[0]} to {per[-1]}"
    dropped = sum(r["rt_dropped"] for r in table)
    knowledge = (args.knowledge_note + " ") if args.knowledge_note else ""

    def chance_sentence(a, b):
        above = [LABELS[c] for c, s in (("zero-text", a), ("text-control", b)) if s["mean"] > CHANCE]
        if len(above) == 2:
            return "Both group means were above the 50% chance level."
        if len(above) == 1:
            return f"Only the {above[0]} mean was above the 50% chance level."
        return "Neither group mean was above the 50% chance level."

    lines = [
        "# V. Results (paper-ready draft)", "",
        "> Written by `analysis/analyze_pilot.py`; every number comes from the data. Edit freely, but "
        "rerunning the script overwrites this file.", "",
        "## A. Participants and measures", "",
        f"{sum(n.values())} classmates took part ({n['zero-text']} Zero-Text, {n['text-control']} Text-Control), "
        f"assigned alternately in the order they arrived. {knowledge}Each answered {questions} two-choice questions. "
        "Listening Accuracy is the percentage of questions answered correctly (chance = 50%). Response Time is the "
        "time from the start of the spoken word to the answer, averaged over a participant's correct answers; "
        f"{dropped} answer{'s' if dropped != 1 else ''} slower than {args.max_rt / 1000:.0f} s "
        f"{'were' if dropped != 1 else 'was'} excluded. Each participant contributes one value per measure.", "",
        "## B. Listening Accuracy", "",
        f"Mean Listening Accuracy was {fmt(az['mean'])}% (SD = {fmt(az['sd'])}) in the Zero-Text group and "
        f"{fmt(at['mean'])}% (SD = {fmt(at['sd'])}) in the Text-Control group (Table I, Fig. 1a). "
        f"{chance_sentence(az, at)} "
        + contrast(ta, True, "percentage points", 1), "",
        "## C. Response Time", "",
        f"On correct answers, mean Response Time was {fmt(rz['mean'], 0)} ms (SD = {fmt(rz['sd'], 0)}) in the "
        f"Zero-Text group and {fmt(rt_['mean'], 0)} ms (SD = {fmt(rt_['sd'], 0)}) in the Text-Control group "
        "(Table I, Fig. 1b). " + contrast(tr, False, "ms", 0), "",
        "## D. Summary", "",
        "This pilot compared two versions of the same lesson, with and without written words. Neither measure "
        f"differed reliably between conditions with {sum(n.values())} participants, and the confidence intervals "
        "are wide, so the pilot does not show that either version is better. It shows that the procedure and "
        "measures work and gives effect-size estimates "
        f"(accuracy d = {signed(ta['d'], 2)}, response time d = {signed(tr['d'], 2)}; Zero-Text {MINUS} Text-Control) "
        "for planning a larger study.", "",
        "## E. Limitations", "",
    ]
    lines += [l.replace("{KNOWLEDGE}", args.knowledge_note or
                        "[State whether any participant knew Hokkien, Mandarin or another tonal language.]")
              for l in task["limitations"]]
    lines += [
        "- Small, non-random sample of classmates; no pre-test of listening ability.", "",
        "## Table I", "",
        "**TABLE I. LISTENING ACCURACY AND RESPONSE TIME BY CONDITION "
        f"(MEAN \u00b1 SD; n = {n['zero-text']} ZERO-TEXT, n = {n['text-control']} TEXT-CONTROL)**", "",
        "| Measure | Zero-Text | Text-Control | Difference (Zero-Text \u2212 Text-Control) [95% CI] | p |",
        "|---|---:|---:|---:|---:|",
        f"| Listening Accuracy (%) | {fmt(az['mean'])} \u00b1 {fmt(az['sd'])} | {fmt(at['mean'])} \u00b1 {fmt(at['sd'])} | "
        f"{signed(ta['diff'])} [{signed(ta['ci_lo'])}, {signed(ta['ci_hi'])}] | {fmt_p(ta['p_perm'])} |",
        f"| Response Time (ms) | {fmt(rz['mean'], 0)} \u00b1 {fmt(rz['sd'], 0)} | {fmt(rt_['mean'], 0)} \u00b1 {fmt(rt_['sd'], 0)} | "
        f"{signed(tr['diff'], 0)} [{signed(tr['ci_lo'], 0)}, {signed(tr['ci_hi'], 0)}] | {fmt_p(tr['p_perm'])} |", "",
        "*Differences: bootstrap 95% CI (10,000 resamples); p: two-sided permutation test (20,000 shuffles). "
        "One value per participant.*", "",
        "## Figure 1 caption", "",
        "**Fig. 1.** Listening Accuracy (a) and Response Time on correct answers (b) by condition. Bars: group mean; "
        "whiskers: bootstrap 95% CI; dots: individual participants; dashed line: chance (50%). "
        "Files: `fig_results_two_panel` (both panels, full page width) or `fig_accuracy` and `fig_response_time` "
        "(one column each).", "",
    ]
    return "\n".join(lines)


def make_paper_outputs(table, stats, tests, args):
    folder = os.path.join(args.out, "paper")
    os.makedirs(folder, exist_ok=True)
    make_paper_figures(table, folder)
    with open(os.path.join(folder, "results_paper.md"), "w", encoding="utf-8") as handle:
        handle.write(make_paper_text(table, stats, tests, args))


# ------------------------------------------------------------------ main
def main():
    # Some Windows consoles (e.g. cp1251) cannot print every symbol; do not crash on them.
    sys.stdout.reconfigure(errors="replace")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("csv", nargs="+", help="CSV file(s) or wildcards from the ?research panel")
    parser.add_argument("--out", default=os.path.join("analysis", "output"), help="output folder")
    parser.add_argument("--language", help="'nan' (Hokkien pilot) or 'en'; needed only if the files hold both")
    parser.add_argument("--min-trials", type=int,
                        help="listening trials needed to count a session (default: 12 for nan, 3 for en)")
    parser.add_argument("--max-rt", type=float, default=15000, help="slowest response (ms) kept for Response Time")
    parser.add_argument("--all-sessions", action="store_true", help="pool every session of a participant")
    parser.add_argument("--knowledge-note", help="one sentence for the Limitations, e.g. who knew Hokkien or a tonal language")
    args = parser.parse_args()

    paths = sorted({p for pattern in args.csv for p in glob.glob(pattern)})
    if not paths:
        sys.exit("No CSV files found for: " + " ".join(args.csv))
    os.makedirs(args.out, exist_ok=True)

    warnings = []
    rows = read_rows(paths)
    sessions = parse_listening(rows, warnings)
    languages = sorted({s["language"] for s in sessions.values()})
    if not args.language:
        if len(languages) > 1:
            sys.exit(f"The data holds more than one language ({', '.join(languages)}). "
                     "Add --language nan (Hokkien pilot) or --language en.")
        args.language = languages[0] if languages else "en"
    sessions = {sid: s for sid, s in sessions.items() if s["language"] == args.language}
    if args.min_trials is None:
        args.min_trials = 12 if args.language == "nan" else 3
    table = per_participant(sessions, args.min_trials, args.max_rt, args.all_sessions, warnings)
    if not table:
        sys.exit("No usable participants. Check participant codes and that the lesson reached the listening test.")

    stats, tests = {}, {}
    for measure in ("accuracy", "rt_mean"):
        for c in CONDITIONS:
            stats[(measure, c)] = describe([r[measure] for r in table if r["condition"] == c])
        tests[measure] = compare([r[measure] for r in table if r["condition"] == "zero-text"],
                                 [r[measure] for r in table if r["condition"] == "text-control"])
    counts = {c: sum(1 for r in table if r["condition"] == c) for c in CONDITIONS}
    for c in CONDITIONS:
        if counts[c] < 5:
            warnings.append(f"Only {counts[c]} participant(s) in {LABELS[c]}; aim for at least 8–10 per group.")
    trials_pooled = {c: (sum(r["n_correct"] for r in table if r["condition"] == c),
                         sum(r["n_trials"] for r in table if r["condition"] == c)) for c in CONDITIONS}

    with open(os.path.join(args.out, "participants.csv"), "w", newline="", encoding="utf-8-sig") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(table[0].keys()))
        writer.writeheader()
        writer.writerows(table)
    tables_md = make_tables(table, stats, tests, args)
    with open(os.path.join(args.out, "tables.md"), "w", encoding="utf-8") as handle:
        handle.write(tables_md)
    plot_measure(table, "accuracy", "Listening Accuracy (%)", "Figure 1. Listening Accuracy by condition",
                 os.path.join(args.out, "figure1_accuracy.png"), chance=CHANCE)
    plot_measure(table, "rt_mean", "Response Time on correct answers (ms)",
                 "Figure 2. Response Time by condition", os.path.join(args.out, "figure2_response_time.png"))
    plot_scatter(table, os.path.join(args.out, "figure3_accuracy_vs_speed.png"))
    with open(os.path.join(args.out, "results_section.md"), "w", encoding="utf-8") as handle:
        handle.write(draft_results(table, stats, tests, args, warnings, trials_pooled))
        handle.write("\n---\n\n" + tables_md)
        handle.write(f"\n*Generated {datetime.now():%Y-%m-%d %H:%M} from {len(paths)} file(s).*\n")

    make_paper_outputs(table, stats, tests, args)
    print(tables_md)
    for w in dict.fromkeys(warnings):
        print("NOTE:", w)
    print(f"\nWrote tables, 3 figures and a draft Results section to {args.out}/")


if __name__ == "__main__":
    main()
