#!/usr/bin/env python3
"""Print a participant link sheet for the pilot (alternating Zero-Text / Text-Control).

    python analysis/make_links.py --base http://localhost:8765/ --n 20
    python analysis/make_links.py --base https://your-deployed-site/ --n 20 --trials 5 --research
    python analysis/make_links.py --hokkien --n 20          # links to pilot.html

p01, p03, ... get Zero-Text; p02, p04, ... get Text-Control. Alternating keeps the
two groups the same size; shuffle the order people sit down in so the
assignment is not tied to who your friends are.
"""
import argparse


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--base", default="http://localhost:8765/", help="address of the app")
    parser.add_argument("--n", type=int, default=20, help="number of participants")
    parser.add_argument("--trials", type=int, default=5, help="listening questions per run (3-5)")
    parser.add_argument("--research", action="store_true",
                        help="add ?research so the CSV download panel shows (use it on the researcher's own device)")
    parser.add_argument("--hokkien", action="store_true",
                        help="links for the Hokkien pilot (pilot.html); --trials and --research do not apply")
    args = parser.parse_args()

    base = args.base if "index.html" in args.base or args.base.endswith("/") else args.base + "/"
    if args.hokkien:
        base += "pilot.html"
    print("| Participant | Condition | Link |")
    print("|---|---|---|")
    for i in range(1, args.n + 1):
        condition = "Zero-Text" if i % 2 else "Text-Control"
        params = []
        if args.research and not args.hokkien:
            params.append("research")
        params.append(f"participant=p{i:02d}")
        if i % 2 == 0:
            params.append("condition=text")
        if not args.hokkien:
            params.append(f"trials={args.trials}")
        print(f"| p{i:02d} | {condition} | {base}?{'&'.join(params)} |")


if __name__ == "__main__":
    main()
